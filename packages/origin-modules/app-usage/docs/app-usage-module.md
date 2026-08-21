# App Usage Module

## Overview

The App Usage module (`@shopworx/origin-modules/app-usage`) provides visibility into how users interact with ShopWorx applications. It has two data sources and two corresponding tabs in the UI:

| Tab | Data source | What it tracks |
|-----|-------------|----------------|
| **Page Time** | `POST /server/pagevisit` | Time users spend on each page |
| **Page Hits** | Audit API | API calls made per user/app/feature |

---

## Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/app-usage` | `UsageOverview.vue` | Overview with tables and heatmap |
| `/app-usage/user/:id` | `UsageUserDetail.vue` | Drill-down for a single user |

---

## Page Time — Detailed Logic

### 1. How page visits are recorded (`pagetracker.service.js`)

`PageTrackerService` is a singleton instantiated in each Vue app. It hooks into Vue Router to track how long a user stays on each page.

**Lifecycle:**
- `onRouteEnter(to)` — called from `router.afterEach`. Records `enterTimestamp = Date.now()` and starts tracking visibility.
- `onRouteLeave()` — called from `router.beforeEach`. Triggers `_flush()`.
- `_onBeforeUnload()` — called on tab/browser close. Also triggers `_flush()`, using `navigator.sendBeacon` for reliability.

**Fields computed in `_flush()`:**

```
durationMs  = leaveTimestamp - enterTimestamp        (wall-clock time on the page)
activeMs    = time the browser tab was actually visible during the visit
              (paused when tab is hidden, resumed when tab becomes visible)
activeMs is capped at durationMs.
```

Visits shorter than **1 000 ms** are discarded (redirects / guard bounces).

**Payload sent to `POST /server/pagevisit`:**

```json
{
  "pageName":       "<Vue route name>",
  "URI":            "<full path, e.g. /oem-defect-entry>",
  "app":            "<app name, e.g. 'infinity'>",
  "enterTimestamp": 1708000000000,
  "leaveTimestamp": 1708000120000,
  "durationMs":     120000,
  "activeMs":       95000
}
```

For tab-close events `sessionId` is also embedded in the body (because `sendBeacon` cannot send custom headers).

---

### 2. Visibility tracking

`document.visibilitychange` is used to measure only the time the tab is actually in focus:

- Tab hidden → accumulated time so far is saved into `_accumulatedActiveMs`.
- Tab visible again → `_visibleSince` is reset to `Date.now()`.
- On flush → remaining visible segment is added: `activeMs = _accumulatedActiveMs + (now - _visibleSince)`.

---

### 3. Fetching page views (`app-usage-store.js`)

Action `fetchPageViews`:
1. Ensures the user cache is populated (`fetchUsers`).
2. Fetches webapp metadata (`fetchWebApps`) for page-name resolution.
3. Calls `UsageService.fetchPageViews(queryParams)` with `datefrom` / `dateto` ms timestamps.
4. Filters out Origin/Origin-IDAP app records (not needed for usage analysis).
5. Stores results in `state.pageViews`.

---

### 4. Page-name resolution (`buildWebAppLookup` / `resolvePageInfo`)

`GET /server/webapp` returns webapp records with `webAppLink`, `webAppDescription`, and `webAppName`.

`buildWebAppLookup` indexes them by:
- The path extracted from `webAppLink` (everything after `#`, e.g. `/oem-defect-entry`)
- The `webAppName` camelCase route name (fallback)

`resolvePageInfo(uri, lookup, routeName)` tries:
1. Exact URI match
2. URI with/without leading slash
3. Route name fallback

This converts raw URIs like `/oem-repairtime-dashboard` into human-readable names like `Oem repairtime dashboard`.

---

### 5. Store getters — Page Time

#### `pageViewSummary`
Aggregates across all `pageViews`:
- `totalViews` — count of records
- `totalDurationMs` — sum of `durationMs`
- `totalActiveMs` — sum of `activeMs`
- `avgDurationMs` — `totalDurationMs / totalViews`
- `mostVisitedPage` — page with the highest visit count

#### `pageViewsByPage`
Groups by `URI`, returns per-page rows:
- `page` (resolved name), `app`, `views`, `totalDurationMs`, `totalActiveMs`, `avgDurationMs`

#### `pageViewsByUser`
Groups by `userId`, returns per-user rows:
- `user` (resolved username), `views`, `totalDurationMs`, `totalActiveMs`

#### `pageUserDurationMatrix`
Builds a Page × User matrix for the heatmap.
- **Cell value: `activeMs`** (tab-visible time, not wall-clock duration)
- Returns `{ pages[], users[], points[] }` where each point is `[pageIndex, userIndex, totalActiveMs]`

---

### 6. UsageOverview — Page Time Tab UI

**Summary cards** (top row):
| Card | Value |
|------|-------|
| Total page views | `pageViewSummary.totalViews` |
| Total time spent | `pageViewSummary.totalDurationMs` formatted |
| Avg time / page | `pageViewSummary.avgDurationMs` formatted |
| Most visited page | `pageViewSummary.mostVisitedPage` |

**Heatmap (Highcharts):**
- Type: `heatmap`
- X-axis: page names
- Y-axis: users
- **Cell color/value: total `activeMs` per (page, user) pair**
- Tooltip: `Active time: Xm Ys`
- Data labels shown when ≤ 10 users and ≤ 15 pages
- Scrollable plot area kicks in when pages exceed container width (~80 px/column)

**Table: Time by page** — columns: App, Page, Page Views, Total Time Spent, Avg Time / Page

**Table: Usage by user** — columns: User, Page Views, Total Time Spent, Active Time

Clicking a user row navigates to `UsageUserDetail` (`/app-usage/user/:id`).

---

### 7. UsageUserDetail — Page Visits table

Shows page-level records for the selected user:

| Column | Source field |
|--------|-------------|
| App | resolved from `pv.URI` / `pv.app` |
| Page | resolved from `pv.URI` / `pv.pageName` |
| Duration | `pv.durationMs` formatted |
| Active time | `pv.activeMs` formatted |
| Visited at | `pv.enterTimestamp` formatted |

---

### 8. Duration formatting

All durations use the same `formatDuration(ms)` helper:

```
< 60 s   → "45s"
< 1 h    → "3m 12s"
≥ 1 h    → "1h 5m"
0 / null → "-"
```

---

## Key files

| File | Purpose |
|------|---------|
| `packages/services/api/pagetracker.service.js` | Client-side page visit recorder |
| `packages/origin-modules/app-usage/src/app-usage-store.js` | Vuex store — state, actions, getters |
| `packages/origin-modules/app-usage/src/views/UsageOverview.vue` | Main overview UI (tabs, heatmap, tables) |
| `packages/origin-modules/app-usage/src/views/UsageUserDetail.vue` | Per-user drill-down UI |
| `packages/origin-modules/app-usage/src/utils/uriToAppMap.js` | URI → app/feature mapping, record normalisation |
| `packages/origin-modules/app-usage/src/locales/en.json` | i18n strings |
