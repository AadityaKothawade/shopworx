/**
 * URI to App Name Mapping
 * Maps URI patterns to their corresponding application names
 */

/**
 * Maps URI patterns to app names
 * Key: URI pattern (string or regex pattern)
 * Value: App display name
 */
const URI_TO_APP_MAP = {
  // Downtime Log app
  '/downtime': 'Downtime Log',
  '/hourlyproduction': 'Hourly Production',
  '/opedashboardreport': 'Line Performance',
  '/drrreport': 'DRR Report',
  '/downtimebymachine': 'Downtime Analysis',
  'alarmmaster': 'Master Data - Alarms',
  '/gravity': 'Master Data - Gravity',
  '/machine': 'Master Data - Machine',
  '/defectmapping': 'Master Data - Defect Mapping',
  '/defectcodes': 'Master Data - Defect Codes',
  '/part': 'Master Data - Part',
  '/announcementsconfig': 'Master Data - Announcements',
  '/reworkactions': 'Master Data - Rework Actions',
  '/locationcodes': 'Master Data - Location Codes',
  '/parameters': 'Master Data - Parameters',
  '/processdashboard': 'Process Dashboard',
  '/mttr': 'Maintenance Analysis',
  '/mtbf': 'Maintenance Analysis',
  '/customerlogo': 'Others'

  // '/production-log': 'Production Log',
  // '/maintenance': 'Maintenance',
  // etc.
};

/**
 * Extracts app name from URI
 * @param {string} uri - The URI from the audit record
 * @returns {string} - The app name, or 'Others' if not found
 */
export const getAppFromUri = (uri) => {
  if (!uri || typeof uri !== 'string') {
    return 'Others';
  }

  // Check each mapping pattern
  for (const [pattern, appName] of Object.entries(URI_TO_APP_MAP)) {
    if (uri.includes(pattern)) {
      return appName;
    }
  }

  // If no match found, try to extract from URI structure
  // Pattern: /server/elements/{elementName}/records
  const match = uri.match(/\/server\/elements\/([^/]+)/);
  if (match && match[1]) {
    const elementName = match[1];
    // Skip numeric-only segments (e.g. HTTP error codes like 500, 401 embedded in URIs)
    if (/^\d+$/.test(elementName)) {
      return 'Others';
    }
    // Convert element name to title case as fallback
    return elementName
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  return 'Others';
};

/**
 * Gets the feature/action from URI and request method
 * @param {string} uri - The URI from the audit record
 * @param {string} requestMethod - The HTTP method (GET, POST, PUT, DELETE, etc.)
 * @returns {string} - The feature/action name
 */
export const getFeatureFromUri = (uri, requestMethod) => {
  if (!uri || typeof uri !== 'string') {
    return 'Others';
  }

  const method = (requestMethod || '').toUpperCase();
  
  // Extract the action from URI
  // Pattern: /server/elements/{elementName}/records/{id} -> Update
  // Pattern: /server/elements/{elementName}/records -> List/Create
  const hasId = /\/records\/[^/]+/.test(uri);
  
  if (hasId) {
    if (method === 'PUT' || method === 'PATCH') {
      return 'Update';
    }
    if (method === 'DELETE') {
      return 'Delete';
    }
    if (method === 'GET') {
      return 'View';
    }
  } else {
    if (method === 'GET') {
      return 'List';
    }
    if (method === 'POST') {
      return 'Create';
    }
  }

  // Fallback: return method + last part of URI
  const parts = uri.split('/').filter(Boolean);
  const lastPart = parts[parts.length - 1] || 'records';
  return `${method} ${lastPart}`;
};

/**
 * TV/Kiosk user-agent patterns for device type detection (all lowercase — matched case-insensitively)
 */
const TV_KIOSK_PATTERNS = ['smarttv', 'smart-tv', 'crkey', 'web0s', 'webos', 'tizen', 'philipstv', 'hbbtv', 'bravia', 'kiosk', 'netcast', 'wv'];

/**
 * Classifies a user-agent string as 'tv-kiosk' or 'browser'
 * @param {string} userAgent - User-Agent header value from the audit record
 * @returns {string} - 'tv-kiosk' or 'browser'
 */
export const getDeviceType = (userAgent) => {
  if (!userAgent) return 'browser';
  const lower = userAgent.toLowerCase();
  return TV_KIOSK_PATTERNS.some((p) => lower.includes(p)) ? 'tv-kiosk' : 'browser';
};

/**
 * Adds a new URI pattern to app mapping
 * @param {string} pattern - URI pattern to match
 * @param {string} appName - App display name
 */
export const addUriMapping = (pattern, appName) => {
  URI_TO_APP_MAP[pattern] = appName;
};

/**
 * Gets all current mappings (for debugging/admin purposes)
 * @returns {Object} - Copy of the mapping object
 */
export const getAllMappings = () => {
  return { ...URI_TO_APP_MAP };
};

/**
 * Parses timestamp string to Date object
 * Handles formats like "22-12-2025:19:10:54" and ISO strings
 * @param {string|Date} ts - Timestamp string or Date object
 * @returns {Date|null} - Parsed date or null if invalid
 */
export const parseTimestamp = (ts) => {
  if (!ts) return null;
  
  // If already a Date object, validate it
  if (ts instanceof Date) {
    return Number.isNaN(ts.getTime()) ? null : ts;
  }
  
  // Must be a string to continue
  if (typeof ts !== 'string') return null;
  
  // Handle format: "22-12-2025:19:10:54"
  const customFormatRegex = /^\d{2}-\d{2}-\d{4}:\d{2}:\d{2}:\d{2}$/;
  if (customFormatRegex.test(ts)) {
    try {
      // Split on first colon to separate date and time
      const colonIndex = ts.indexOf(':');
      if (colonIndex === -1) return null;
      
      const datePart = ts.substring(0, colonIndex);
      const timePart = ts.substring(colonIndex + 1);
      
      if (!datePart || !timePart) return null;
      
      const [day, month, year] = datePart.split('-');
      const [hour, minute, second] = timePart.split(':');
      
      if (!day || !month || !year || !hour || !minute || !second) return null;
      
      const isoString = `${year}-${month}-${day}T${hour}:${minute}:${second}`;
      const date = new Date(isoString);
      return Number.isNaN(date.getTime()) ? null : date;
    } catch (e) {
      return null;
    }
  }
  
  // Try standard Date parsing
  try {
    const date = new Date(ts);
    return Number.isNaN(date.getTime()) ? null : date;
  } catch (e) {
    return null;
  }
};

/**
 * Normalizes audit record to common format
 * Handles both new format (URI-based) and legacy format
 * @param {Object} rec - Raw audit record
 * @returns {Object} - Normalized record
 */
export const normalizeRecord = (rec) => {
  // Only process records that have createdTimestamp
  if (!rec.createdTimestamp) {
    return null; // Ignore records without createdTimestamp
  }

  // New format: URI-based audit records
  if (rec.URI) {
    return {
      user: rec.userId?.toString() || rec.user || rec.userName || 'Others',
      app: rec.app || getAppFromUri(rec.URI),
      feature: getFeatureFromUri(rec.URI, rec.requestMethod),
      createdTimestamp: rec.createdTimestamp,
      uri: rec.URI,
      method: rec.requestMethod,
      elementId: rec.elementId,
      customerId: rec.customerId,
      siteId: rec.siteId,
      deviceType: getDeviceType(rec.userAgent),
      // Keep original record for reference
      _original: rec,
    };
  }

  // Legacy format: direct fields (only if has createdTimestamp)
  return {
    user: rec.user || rec.userName || rec.userId?.toString() || 'Others',
    app: rec.app || rec.appName || rec.dashboard || 'Others',
    feature: rec.feature || rec.featureName || rec.action || rec.requestMethod || 'Others',
    createdTimestamp: rec.createdTimestamp,
    uri: rec.URI || null,
    method: rec.requestMethod || null,
    elementId: rec.elementId || null,
    customerId: rec.customerId || null,
    siteId: rec.siteId || null,
    deviceType: getDeviceType(rec.userAgent),
    // Keep original record for reference
    _original: rec,
  };
};

