/* eslint-env browser */
import ApiService from './api.service';

/**
 * Client-side page visit tracker.
 * Tracks route enter/leave events in Vue apps, calculates page dwell time
 * (wall-clock duration and active/visible time), and sends page visit records
 * to the backend via ApiService.post (normal nav) or sendBeacon (tab close).
 *
 * For TV/kiosk devices that may be switched off without triggering beforeunload,
 * a periodic heartbeat flushes the current page as a self-contained chunk every
 * HEARTBEAT_INTERVAL_MS. Each chunk has its own enterTimestamp/leaveTimestamp so
 * the frontend can sum durationMs across chunks to reconstruct total page time.
 *
 * Usage:
 *   - Call onRouteEnter(to) in router.afterEach
 *   - Call onRouteLeave() in router.beforeEach (before next())
 *   - The tracker self-initializes on first onRouteEnter when sessionId is available
 */

const HEARTBEAT_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

class PageTrackerService {
  constructor() {
    this._initialized = false;
    this._currentPage = null;
    this._visibleSince = null; // timestamp when tab became visible
    this._accumulatedActiveMs = 0; // active time accumulated so far
    this._appName = null;
    this._heartbeatEnabled = false;
    this._heartbeatTimer = null;
    this._boundVisibilityChange = this._onVisibilityChange.bind(this);
    this._boundBeforeUnload = this._onBeforeUnload.bind(this);
  }

  /**
   * Set the app name (e.g., 'infinity', 'oas', 'origin').
   * Should be called once during app initialization.
   */
  setAppName(appName) {
    this._appName = appName;
  }

  /**
   * Enable the periodic heartbeat flush (intended for TV/kiosk apps like dashboard-viewer).
   * Must be called before the first route enter.
   */
  enableHeartbeat() {
    this._heartbeatEnabled = true;
  }

  /**
   * Initialize the tracker. Called lazily on first route enter.
   */
  _init() {
    if (this._initialized) return;
    document.addEventListener('visibilitychange', this._boundVisibilityChange);
    window.addEventListener('beforeunload', this._boundBeforeUnload);
    if (this._heartbeatEnabled) {
      this._heartbeatTimer = setInterval(() => this._heartbeatFlush(), HEARTBEAT_INTERVAL_MS);
    }
    this._initialized = true;
  }

  /**
   * Tear down the tracker. Call on logout or app destroy.
   */
  destroy() {
    this._flush(false);
    clearInterval(this._heartbeatTimer);
    this._heartbeatTimer = null;
    document.removeEventListener('visibilitychange', this._boundVisibilityChange);
    window.removeEventListener('beforeunload', this._boundBeforeUnload);
    this._initialized = false;
  }

  /**
   * Called from router.afterEach when a new page is entered.
   * @param {Object} to - Vue Router route object
   */
  onRouteEnter(to) {
    if (!to || !to.name) return;

    // Lazy init on first call
    if (!this._initialized) {
      const sessionId = ApiService.instance.defaults.headers.common.sessionId;
      if (!sessionId) return; // not logged in yet
      this._init();
    }

    const now = Date.now();
    this._currentPage = {
      pageName: to.name,
      path: to.fullPath || to.path,
      enterTimestamp: now,
    };
    this._accumulatedActiveMs = 0;
    this._visibleSince = document.hidden ? null : now;
  }

  /**
   * Called from router.beforeEach when leaving the current page.
   * Calculates duration and sends the page visit record.
   */
  onRouteLeave() {
    this._flush(false);
  }

  /**
   * Flush the current page visit (send it and reset state).
   * @param {boolean} isUnload - true when called from beforeunload
   */
  _flush(isUnload) {
    if (!this._currentPage) return;

    const now = Date.now();
    const { pageName, path, enterTimestamp } = this._currentPage;
    const durationMs = now - enterTimestamp;

    // Accumulate any remaining visible time
    let activeMs = this._accumulatedActiveMs;
    if (this._visibleSince) {
      activeMs += (now - this._visibleSince);
    }

    // Don't send sub-second visits (likely redirects or guard bounces)
    if (durationMs < 1000) {
      this._currentPage = null;
      return;
    }

    const payload = {
      pageName,
      URI: path,
      app: this._appName || 'unknown',
      enterTimestamp,
      leaveTimestamp: now,
      durationMs,
      activeMs: Math.min(activeMs, durationMs), // activeMs can't exceed total
    };

    this._sendPageVisit(payload, isUnload);
    this._currentPage = null;
    this._accumulatedActiveMs = 0;
    this._visibleSince = null;
  }

  /**
   * Periodic heartbeat flush â€” sends the current page chunk and resets the
   * chunk window without clearing _currentPage. This ensures TV/kiosk devices
   * that are switched off mid-session still have their time recorded up to the
   * last heartbeat (at most HEARTBEAT_INTERVAL_MS of data is lost per kill).
   */
  _heartbeatFlush() {
    if (!this._currentPage) return;

    const now = Date.now();
    const { pageName, path, enterTimestamp } = this._currentPage;
    const durationMs = now - enterTimestamp;

    // Accumulate any remaining visible time for this chunk
    let activeMs = this._accumulatedActiveMs;
    if (this._visibleSince) {
      activeMs += (now - this._visibleSince);
    }

    if (durationMs < 1000) return;

    const payload = {
      pageName,
      URI: path,
      app: this._appName || 'unknown',
      enterTimestamp,
      leaveTimestamp: now,
      durationMs,
      activeMs: Math.min(activeMs, durationMs),
    };

    this._sendPageVisit(payload, false);

    // Reset chunk window â€” same page continues, new start time
    this._currentPage.enterTimestamp = now;
    this._accumulatedActiveMs = 0;
    this._visibleSince = document.hidden ? null : now;
  }

  /**
   * Handle visibility change events.
   * Pauses active-time accumulation when tab is hidden,
   * resumes when tab becomes visible.
   */
  _onVisibilityChange() {
    if (!this._currentPage) return;

    const now = Date.now();
    if (document.hidden) {
      // Tab going hidden â€” accumulate active time so far
      if (this._visibleSince) {
        this._accumulatedActiveMs += (now - this._visibleSince);
        this._visibleSince = null;
      }
    } else {
      // Tab becoming visible â€” start tracking active time again
      this._visibleSince = now;
    }
  }

  /**
   * Handle browser close / tab close.
   * Flushes the current page visit via sendBeacon.
   */
  _onBeforeUnload() {
    this._flush(true);
  }

  /**
   * Send the page visit data to the backend.
   * Uses ApiService.post for normal navigations (visible in Network tab, includes headers).
   * Uses navigator.sendBeacon only during page unload (fire-and-forget, reliable on close).
   * @param {boolean} useBeacon - true to use sendBeacon (unload scenario)
   */
  _sendPageVisit(data, useBeacon) {
    const sessionId = ApiService.instance.defaults.headers.common.sessionId;
    if (!sessionId) return;

    const url = '/server/pagevisit';

    if (useBeacon && navigator.sendBeacon) {
      // sendBeacon for unload â€” include sessionId in body since headers aren't available
      const payload = Object.assign({}, data, { sessionId });
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(url, blob);
      return;
    }

    // Normal navigation â€” use axios (sessionId header sent automatically)
    try {
      ApiService.post(url, data);
    } catch (e) {
      // Silent failure â€” page tracking is best-effort
    }
  }
}

export default new PageTrackerService();
