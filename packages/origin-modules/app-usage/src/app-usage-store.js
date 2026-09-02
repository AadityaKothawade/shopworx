import UsageService from '@shopworx/services/api/usage.service';
import UserService from '@shopworx/services/api/user.service';
import { set, toggle } from '@shopworx/services/util/store.helper';
import { normalizeRecord, parseTimestamp, getDeviceType } from './utils/uriToAppMap';
import DEFAULT_SOLUTION_DATA, { flattenSolutionData } from './utils/defaultSolution';

/**
 * Extracts the in-app path from a webAppLink for matching against page visit URIs.
 * Examples:
 *   '/oas/#/oem-defect-entry' → '/oem-defect-entry'
 *   '/dashboards/#/d/stellantis-pbs-buffer-area-dashboard' →
 *    '/d/stellantis-pbs-buffer-area-dashboard'
 *   'downtime-log' → '/downtime-log'
 *   'oem-hourly-production' → '/oem-hourly-production'
 */
const extractPathFromWebAppLink = (webAppLink) => {
  if (!webAppLink) return null;
  const hashIndex = webAppLink.indexOf('#');
  if (hashIndex !== -1) {
    return webAppLink.substring(hashIndex + 1);
  }
  // No hash — treat as a slug; ensure leading slash
  return webAppLink.startsWith('/') ? webAppLink : `/${webAppLink}`;
};


/**
 * Derives the app category from a webAppLink prefix.
 * @param {string} webAppLink - e.g. '/oas/#/oem-defect-entry', '/dashboards/#/d/foo'
 * @returns {string} - 'Infinity', 'Origin', 'OAS', or 'Dashboard'
 */
const getAppCategory = (webAppLink) => {
  if (!webAppLink) return 'Infinity';
  const lower = webAppLink.toLowerCase();
  if (lower.startsWith('/dashboards/') || lower.startsWith('dashboards/')) return 'Dashboard';
  if (lower.startsWith('/origin/') || lower.startsWith('origin/')) return 'Origin';
  if (lower.startsWith('/oas/') || lower.startsWith('oas/')) return 'OAS';
  // /infinity/, plain slugs → Infinity
  return 'Infinity';
};

/**
 * Maps the tracker's raw app name (e.g. 'infinity', 'oas') to a display-friendly name.
 * Used as fallback when no webAppLookup match is found.
 */
const APP_NAME_MAP = {
  infinity: 'Infinity',
  oas: 'OAS',
  origin: 'Origin',
  'origin-idap': 'Origin',
  dashboards: 'Dashboard',
  'dashboard-viewer': 'Dashboard',
  'maintenance-app': 'Maintenance',
};
const normalizeAppName = (raw) => {
  if (!raw) return '-';
  return APP_NAME_MAP[raw.toLowerCase()] || raw;
};


/**
 * Builds a lookup map from page visit URI → { pageName, appName }.
 * Indexes by both the extracted path from webAppLink and the webAppName (route name).
 * @param {Array} webApps - Array of webapp objects from GET /server/webapp
 * @returns {Object} - Map of normalized path/name → { pageName, appName }
 */
const buildWebAppLookup = (webApps) => {
  const lookup = {};
  if (!Array.isArray(webApps)) return lookup;
  webApps.forEach((wa) => {
    if (!wa.webAppDescription) return;
    const entry = {
      pageName: wa.webAppDescription,
      appName: getAppCategory(wa.webAppLink),
    };
    const path = extractPathFromWebAppLink(wa.webAppLink);
    if (path) {
      lookup[path] = entry;
    }
    // Also index by webAppName (camelCase route name) for fallback matching
    if (wa.webAppName) {
      lookup[wa.webAppName] = entry;
    }
  });
  return lookup;
};

/**
 * Resolves a page visit to { pageName, appName } using the webapp lookup.
 * Tries matching by URI first, then falls back to the route name (pageName).
 * @param {string} uri - The page visit URI (e.g., '/oem-repairtime-dashboard')
 * @param {Object} webAppLookup - Map from path/name → { pageName, appName }
 * @param {string} [routeName] - The Vue route name (e.g., 'repairtimeDashboard')
 * @returns {{ pageName: string, appName: string }|null}
 */
const resolvePageInfo = (uri, webAppLookup, routeName) => {
  if (!webAppLookup) return null;
  if (uri) {
    if (webAppLookup[uri]) return webAppLookup[uri];
    const withSlash = uri.startsWith('/') ? uri : `/${uri}`;
    if (webAppLookup[withSlash]) return webAppLookup[withSlash];
    const withoutSlash = uri.startsWith('/') ? uri.substring(1) : uri;
    if (webAppLookup[`/${withoutSlash}`]) return webAppLookup[`/${withoutSlash}`];
  }
  // Fallback: try matching by route name (webAppName is camelCase like route names)
  if (routeName && webAppLookup[routeName]) return webAppLookup[routeName];
  return null;
};

const defaultRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 6);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  return {
    startDate: start,
    endDate: end,
  };
};

/**
 * Builds query parameters for the audit API
 * Consistent with other modules: uses lowercase 'datefrom' and 'dateto' with timestamps (milliseconds)
 * @param {Object} filters - Filter object with startDate and endDate
 * @returns {Object} - Query parameters object with datefrom and dateto as timestamps
 */
const buildQueryParams = (filters) => {
  const params = {};
  if (filters.startDate && filters.startDate instanceof Date) {
    try {
      const time = filters.startDate.getTime();
      if (!Number.isNaN(time) && Number.isFinite(time)) {
        params.datefrom = time;
      }
    } catch (e) {
      console.warn('Invalid startDate in filters:', e);
    }
  }
  if (filters.endDate && filters.endDate instanceof Date) {
    try {
      const time = filters.endDate.getTime();
      if (!Number.isNaN(time) && Number.isFinite(time)) {
        params.dateto = time;
      }
    } catch (e) {
      console.warn('Invalid endDate in filters:', e);
    }
  }
  return params;
};


/**
 * Filters audit records by user and TV-device flag.
 * @param {Array} records - Raw records from API
 * @param {Object} filters - { user, tvOnly }
 * @param {Object} userCache - userId → { username, … }
 * @returns {Array} - Filtered records
 */
const filterRecords = (records = [], filters = {}, userCache = {}) => records.filter((rec) => {
  if (filters.tvOnly && getDeviceType(rec.userAgent) !== 'tv-kiosk') return false;
  const normalized = normalizeRecord(rec);
  if (!normalized) return false;
  if (filters.user) {
    const uid = String(normalized.user);
    const userName = userCache[uid] ? userCache[uid].username : uid;
    if (userName !== filters.user && uid !== filters.user) return false;
  }
  return true;
});

/**
 * Filters page view records by user and TV-device flag.
 * @param {Array} pageViews - Raw page view records
 * @param {Object} filters - { user, tvOnly }
 * @param {Object} userCache - userId → { username, … }
 * @returns {Array} - Filtered page views
 */
const filterPageViews = (pageViews = [], filters = {}, userCache = {}) => pageViews.filter((pv) => {
  if (filters.tvOnly && getDeviceType(pv.userAgent) !== 'tv-kiosk') return false;
  if (filters.user) {
    const uid = String(pv.userId);
    const userName = userCache[uid] ? userCache[uid].username : uid;
    if (userName !== filters.user && uid !== filters.user) return false;
  }
  return true;
});

/**
 * Safely converts a Date to ISO string, returns empty string if invalid
 * @param {Date} date - Date object to convert
 * @returns {string} - ISO string or empty string
 */
const toSafeISOString = (date) => {
  if (!date) return '';
  if (!(date instanceof Date)) return '';
  
  try {
    const time = date.getTime();
    // Check if date is valid
    if (Number.isNaN(time) || !Number.isFinite(time)) return '';
    
    // Additional validation: check if date is in valid range for ISO strings
    // ISO 8601 dates are valid from year 1 to year 9999
    const year = date.getFullYear();
    if (year < 1 || year > 9999) return '';
    
    // Try to convert to ISO string - this can still fail for edge cases
    return date.toISOString();
  } catch (e) {
    // If toISOString() throws an error, return empty string
    return '';
  }
};

/**
 * Safely gets a timestamp string from a date or string
 * @param {Date|string} dateOrString - Date object or string
 * @returns {string} - Valid timestamp string or empty string
 */
const getSafeTimestampString = (dateOrString) => {
  if (!dateOrString) return '';
  
  if (dateOrString instanceof Date) {
    return toSafeISOString(dateOrString);
  }
  
  // If it's already a string
  if (typeof dateOrString === 'string') {
    // Check if it's already a valid ISO string
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(dateOrString)) {
      // Validate it can be parsed
      try {
        const testDate = new Date(dateOrString);
        if (!Number.isNaN(testDate.getTime()) && Number.isFinite(testDate.getTime())) {
          return dateOrString;
        }
      } catch (e) {
        // Not a valid ISO string, try parsing
      }
    }
    
    // Try to parse and convert
    const parsed = parseTimestamp(dateOrString);
    if (parsed && parsed instanceof Date) {
      return toSafeISOString(parsed);
    }
    
    // Return empty string if can't be parsed
    return '';
  }
  
  return '';
};

const aggregate = (records = []) => {
  const byUser = {};
  const byApp = {};
  const byFeature = {};
  
  records.forEach((rec, index) => {
    // If record is already normalized (has user, app, feature, createdTimestamp), use it directly
    // Otherwise, normalize it from the original record
    let normalized;
    if (rec._original) {
      // Use original record for normalization to get proper createdTimestamp
      normalized = normalizeRecord(rec._original);
      // Skip if record doesn't have createdTimestamp
      if (!normalized) return;
      // But use the resolved username from the already-normalized record
      normalized.user = rec.user;
    } else if (rec.user && rec.app && rec.feature && rec.createdTimestamp) {
      // Already normalized, use as-is
      normalized = rec;
    } else {
      // Not normalized, normalize it
      normalized = normalizeRecord(rec);
      // Skip if record doesn't have createdTimestamp
      if (!normalized) return;
    }
    const { user, app, feature, createdTimestamp } = normalized;
    
    // Parse createdTimestamp for comparison and convert to ISO string for lastAccess
    // lastAccess is always derived from createdTimestamp
    const ts = parseTimestamp(createdTimestamp);
    const tsString = getSafeTimestampString(ts || createdTimestamp);

    if (!byUser[user]) {
      // Initialize user entry with lastAccess from createdTimestamp
      byUser[user] = { 
        user, 
        hits: 0, 
        lastAccess: tsString || '', // lastAccess from createdTimestamp
        topApp: app 
      };
    }
    byUser[user].hits += 1;
    
    // Update lastAccess using createdTimestamp - always use the most recent createdTimestamp
    if (ts && ts instanceof Date) {
      try {
        const time = ts.getTime();
        if (!Number.isNaN(time) && Number.isFinite(time) && tsString) {
          const currentLastAccess = parseTimestamp(byUser[user].lastAccess);
          if (!currentLastAccess || !(currentLastAccess instanceof Date)) {
            // If current is invalid or empty, update with new createdTimestamp
            byUser[user].lastAccess = tsString;
          } else {
            try {
              const currentTime = currentLastAccess.getTime();
              if (Number.isNaN(currentTime) || !Number.isFinite(currentTime)) {
                // If current is invalid, update with new createdTimestamp
                byUser[user].lastAccess = tsString;
              } else if (ts > currentLastAccess) {
                // If new createdTimestamp is more recent, update lastAccess
                byUser[user].lastAccess = tsString;
              }
            } catch (e) {
              // If comparison fails, update with new createdTimestamp
              byUser[user].lastAccess = tsString;
            }
          }
        } else if (tsString && !byUser[user].lastAccess) {
          // If we have a valid string from createdTimestamp but current is empty, set it
          byUser[user].lastAccess = tsString;
        }
      } catch (e) {
        // If date operations fail, but we have a string from createdTimestamp, use it if current is empty
        if (tsString && !byUser[user].lastAccess) {
          byUser[user].lastAccess = tsString;
        }
      }
    } else if (tsString && !byUser[user].lastAccess) {
      // Even if we can't parse createdTimestamp as Date, if we have a string and current is empty, use it
      byUser[user].lastAccess = tsString;
    }
    
    // Update top app (most frequently used)
    byUser[user].topApp = app;

    // Collapse all "Master Data - *" variants into a single "Master Data" entry
    const appKey = app.startsWith('Master Data') ? 'Master Data' : app;
    if (!byApp[appKey]) {
      byApp[appKey] = { app: appKey, hits: 0, users: new Set() };
    }
    byApp[appKey].hits += 1;
    byApp[appKey].users.add(user);

    if (!byFeature[feature]) {
      byFeature[feature] = { feature, hits: 0, users: new Set() };
    }
    byFeature[feature].hits += 1;
    byFeature[feature].users.add(user);
  });

  const toArr = (obj, type) => Object.values(obj).map((item) => {
    if (type !== 'user') {
      return {
        ...item,
        users: item.users.size,
      };
    }
    return item;
  });

  const result = {
    byUser: toArr(byUser, 'user'),
    byApp: toArr(byApp, 'app'),
    byFeature: toArr(byFeature, 'feature'),
  };
  
  return result;
};

export default ({
  namespaced: true,
  state: {
    filters: {
      ...defaultRange(),
      module: null,
      webApp: null,
      user: null,
    },
    loading: false,
    records: [],
    error: null,
    userCache: {}, // userId -> { id, username, firstName, lastName }
    activeTab: 'api', // 'api' | 'pageviews'
    pageViews: [],
    pageViewLoading: false,
    webApps: [], // raw webapp records from GET /server/webapp
    solution: [], // raw solution records from GET /server/solution
    tvOnly: false, // show only TV/kiosk device activity
  },
  mutations: {
    setFilters: set('filters'),
    setLoading: set('loading'),
    toggleLoading: toggle('loading'),
    setRecords: set('records'),
    setError: set('error'),
    setUserCache: (state, userMap) => {
      state.userCache = { ...state.userCache, ...userMap };
    },
    setActiveTab: set('activeTab'),
    setPageViews: set('pageViews'),
    setPageViewLoading: set('pageViewLoading'),
    setWebApps: set('webApps'),
    setSolution: set('solution'),
    setTvOnly: set('tvOnly'),
  },
  actions: {
    resetFilters: ({ commit }) => {
      commit('setFilters', {
        ...defaultRange(),
        module: null,
        webApp: null,
        user: null,
      });
      commit('setTvOnly', false);
    },
    fetchUsage: async ({ state, commit, dispatch }) => {
      commit('setError', null);
      commit('setLoading', true);
      try {
        // Fetch users if cache is empty
        if (Object.keys(state.userCache).length === 0) {
          await dispatch('fetchUsers');
        }
        
        const queryParams = buildQueryParams(state.filters);
        const { data } = await UsageService.fetchUsage(queryParams);
        if (data && data.results) {
          // Exclude page-visit tracking records — those are shown separately in the Page Visits table
          const results = data.results.filter(
            (rec) => (rec.requestMethod || '').toUpperCase() !== 'PAGEVIEW',
          );
          commit('setRecords', results);
          return true;
        }
        commit('setError', data?.errors?.errorCode || 'NO_DATA');
        commit('setRecords', []);
        return false;
      } catch (e) {
        commit('setError', 'REQUEST_FAILED');
        commit('setRecords', []);
        return false;
      } finally {
        commit('setLoading', false);
      }
    },
    fetchUsers: async ({ commit, state }) => {
      // Skip if already cached
      if (Object.keys(state.userCache).length > 0) {
        return;
      }
      
      try {
        const { data } = await UserService.getUsers();
        if (data && data.results && Array.isArray(data.results)) {
          const userMap = {};
          data.results.forEach((user) => {
            if (user.id || user._id) {
              const userId = String(user.id || user._id);
              const firstName = user.firstName || user.firstname || '';
              const lastName = user.lastName || user.lastname || '';
              const username = user.username || user.email || user.userName || '';
              const fullName = `${firstName} ${lastName}`.trim() || username;
              
              userMap[userId] = {
                id: userId,
                username: fullName || username || userId,
                firstName,
                lastName,
                email: user.email || username,
              };
            }
          });
          commit('setUserCache', userMap);
        }
      } catch (e) {
        // Silently fail - we'll just use userId if username can't be fetched
        console.warn('Failed to fetch users for username resolution:', e);
      }
    },
    fetchSolution: async ({ state, commit }) => {
      if (state.solution.length > 0) return;
      try {
        const { data } = await UsageService.fetchSolution();
        const flat = data ? flattenSolutionData(data) : [];
        commit('setSolution', flat.length > 0 ? flat : flattenSolutionData(DEFAULT_SOLUTION_DATA));
      } catch (e) {
        console.warn('Failed to fetch solution, using defaults:', e);
        commit('setSolution', flattenSolutionData(DEFAULT_SOLUTION_DATA));
      }
    },
    fetchWebApps: async ({ state, commit }) => {
      if (state.webApps.length > 0) return;
      try {
        const { data } = await UsageService.fetchWebApps();
        if (data && data.results && Array.isArray(data.results)) {
          commit('setWebApps', data.results);
        }
      } catch (e) {
        console.warn('Failed to fetch web apps:', e);
      }
    },
    fetchPageViews: async ({ state, commit, dispatch }) => {
      commit('setPageViewLoading', true);
      try {
        if (Object.keys(state.userCache).length === 0) {
          await dispatch('fetchUsers');
        }
        await dispatch('fetchWebApps');
        await dispatch('fetchSolution');
        const queryParams = buildQueryParams(state.filters);
        const { data } = await UsageService.fetchPageViews(queryParams);
        if (data && data.results) {
          const results = Array.isArray(data.results) ? data.results : [];
          // Filter out Origin app page views, error pages (401, 500), and login pages
          const EXCLUDED_URIS = new Set(['401', '/401', '500', '/500', 'login', '/login']);
          const filtered = results.filter((pv) => {
            const app = (pv.app || '').toLowerCase();
            if (app === 'origin' || app === 'origin-idap') return false;
            const uri = (pv.URI || '').trim();
            const pageName = (pv.pageName || '').trim();
            if (EXCLUDED_URIS.has(uri) || EXCLUDED_URIS.has(pageName)) return false;
            if (uri.startsWith('/login') || uri.startsWith('login')) return false;
            return true;
          });
          commit('setPageViews', filtered);
          return true;
        }
        commit('setPageViews', []);
        return false;
      } catch (e) {
        commit('setPageViews', []);
        return false;
      } finally {
        commit('setPageViewLoading', false);
      }
    },
  },
  getters: {
    getUserName: ({ userCache }) => (userId) => {
      if (!userId) return userId;
      const userIdStr = String(userId);
      const user = userCache[userIdStr];
      return user ? user.username : userIdStr;
    },
    // Sorted list of unique usernames for the User dropdown
    userNames: ({ userCache }) => Object.values(userCache)
      .map((u) => u.username)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
    // Unique modules from solution for the App/Dashboard dropdown.
    // Returns [{ name, description }] objects so the component can use
    // description as display text and name as the filter value.
    moduleNames: ({ solution }) => {
      const seen = new Map();
      solution.forEach(({ moduleName, moduleDescription }) => {
        if (moduleName && !seen.has(moduleName)) {
          seen.set(moduleName, moduleDescription || moduleName);
        }
      });
      return Array.from(seen.entries()).map(([name, description]) => ({ name, description }));
    },
    // Factory getter: returns webAppDescription options for the Modules dropdown
    // filtered by the given moduleName. When moduleName is null/undefined, returns all.
    // Used as this.webAppOptionsForModule(localFilters.module) in the component so that
    // the dropdown updates reactively as the user changes the App/Dashboard selection
    // without waiting for the Apply button to commit to the store.
    webAppOptionsForModule: ({ solution }) => (moduleName) => {
      const seen = new Set();
      return solution
        .filter((s) => s.webAppDescription && (!moduleName || s.moduleName === moduleName))
        .map((s) => s.webAppDescription)
        .filter((d) => !seen.has(d) && seen.add(d))
        .sort((a, b) => a.localeCompare(b));
    },
    // Maps URI paths extracted from solution webAppLinks → webAppDescription.
    // Used to populate the "Module" column (second column) in the Time by page table.
    webAppDescriptionLookup: ({ solution }) => {
      const lookup = {};
      solution.forEach(({ webAppLink, webAppDescription }) => {
        if (!webAppLink || !webAppDescription) return;
        const path = extractPathFromWebAppLink(webAppLink);
        if (!path) return;
        const noSlash = path.startsWith('/') ? path.substring(1) : path;
        lookup[path] = webAppDescription;
        lookup[noSlash] = webAppDescription;
        lookup[`/${noSlash}`] = webAppDescription;
      });
      return lookup;
    },
    // Maps URI paths extracted from solution webAppLinks → moduleDescription.
    // Used to populate the "App / Dashboard" column (first column) in the Time by page table.
    webAppModuleLookup: ({ solution }) => {
      const lookup = {};
      solution.forEach(({ webAppLink, moduleDescription }) => {
        if (!webAppLink) return;
        const path = extractPathFromWebAppLink(webAppLink);
        if (!path) return;
        const noSlash = path.startsWith('/') ? path.substring(1) : path;
        lookup[path] = moduleDescription;
        lookup[noSlash] = moduleDescription;
        lookup[`/${noSlash}`] = moduleDescription;
      });
      return lookup;
    },
    filteredRecords: ({ records, filters, userCache, tvOnly, solution }) => {
      let recs = filterRecords(records, { ...filters, tvOnly }, userCache);

      if ((filters.module || filters.webApp) && solution.length > 0) {
        const solutionSubset = filters.webApp
          ? solution.filter((s) => s.webAppDescription === filters.webApp)
          : solution.filter((s) => s.moduleName === filters.module);

        const pathSegments = solutionSubset
          .map((s) => extractPathFromWebAppLink(s.webAppLink))
          .filter(Boolean);

        // If path segments exist, filter records by URI; if none (module has no mapped URIs
        // e.g. Reports categories, Masters, Admin with empty details), return empty — we cannot
        // attribute API calls to this module without URI mappings.
        recs = pathSegments.length > 0
          ? recs.filter((rec) => {
              const uri = rec.URI || '';
              return pathSegments.some((seg) => uri.includes(seg));
            })
          : [];
      }

      return recs;
    },
    filteredPageViews: ({ pageViews, filters, userCache, solution, tvOnly }) => {
      let pvs = filterPageViews(pageViews, { ...filters, tvOnly }, userCache);

      // Helper: build a Set of URI paths from a subset of solution records
      const buildPathSet = (records) => {
        const paths = new Set();
        records.forEach((s) => {
          if (!s.webAppLink) return;
          const path = extractPathFromWebAppLink(s.webAppLink);
          if (!path) return;
          const noSlash = path.startsWith('/') ? path.substring(1) : path;
          paths.add(path);
          paths.add(noSlash);
          paths.add(`/${noSlash}`);
        });
        return paths;
      };

      const filterByPaths = (list, paths) => list.filter((pv) => {
        const uri = pv.URI || '';
        const noSlash = uri.startsWith('/') ? uri.substring(1) : uri;
        return paths.has(uri) || paths.has(noSlash) || paths.has(`/${noSlash}`);
      });

      // Always restrict to URIs that are configured in the solution.
      // This excludes unmapped pages (e.g. /masters/*, /login) whose modules
      // have no webAppLink entries in the solution details.
      const allSolutionPaths = buildPathSet(solution);
      if (allSolutionPaths.size > 0) pvs = filterByPaths(pvs, allSolutionPaths);

      // Apply App/Dashboard (module) filter
      if (filters.module) {
        const moduleSolution = solution.filter((s) => s.moduleName === filters.module);
        const paths = buildPathSet(moduleSolution);
        if (paths.size > 0) {
          pvs = filterByPaths(pvs, paths);
        } else {
          // Fallback for modules with no webAppLinks (e.g. admin, masters, reports):
          // match by moduleLink URI prefix — admin → /admin/*, reports → /reports/*, etc.
          const moduleLink = moduleSolution.length > 0 ? (moduleSolution[0].moduleLink || '') : '';
          if (moduleLink) {
            const ml = moduleLink.toLowerCase();
            pvs = pvs.filter((pv) => {
              const uri = (pv.URI || '').toLowerCase();
              return uri === `/${ml}` || uri.startsWith(`/${ml}/`);
            });
          } else {
            pvs = [];
          }
        }
      }

      // Apply Modules (webAppDescription) filter — narrows within the selected App/Dashboard
      if (filters.webApp) {
        const paths = buildPathSet(solution.filter((s) => s.webAppDescription === filters.webApp));
        if (paths.size > 0) pvs = filterByPaths(pvs, paths);
      }

      return pvs;
    },
    summary: (state, getters) => {
      const { userCache } = state;
      const filtered = getters.filteredRecords;
      // Normalize and filter out records without createdTimestamp
      const normalizedRecords = filtered
        .map((rec) => {
          const normalized = normalizeRecord(rec);
          // Skip records without createdTimestamp
          if (!normalized) return null;
          // Resolve username if available
          const userIdStr = String(normalized.user);
          const user = userCache[userIdStr];
          return {
            ...normalized,
            user: user ? user.username : normalized.user,
          };
        })
        .filter(Boolean); // Remove null entries
      const totalHits = normalizedRecords.length;
      const users = new Set(normalizedRecords.map((r) => r.user));
      const apps = normalizedRecords.reduce((acc, r) => {
        const app = r.app;
        if (app) acc[app] = (acc[app] || 0) + 1;
        return acc;
      }, {});
      const topApp = Object.keys(apps).sort((a, b) => apps[b] - apps[a])[0] || '-';
      return {
        totalHits,
        uniqueUsers: users.size,
        topApp,
      };
    },
    tables: (state, getters) => {
      const { userCache } = state;
      const filtered = getters.filteredRecords;
      // Resolve usernames before aggregation, but keep original record for createdTimestamp
      const recordsWithUsernames = filtered
        .map((rec) => {
          const normalized = normalizeRecord(rec);
          // Skip records without createdTimestamp
          if (!normalized) return null;
          
          const userIdStr = String(normalized.user);
          const user = userCache[userIdStr];
          // Return normalized record with username resolved, but keep original for aggregate
          // Make sure createdTimestamp is preserved
          return {
            ...normalized,
            user: user ? user.username : normalized.user,
            createdTimestamp: normalized.createdTimestamp, // Explicitly preserve createdTimestamp
            _original: rec, // Keep original for aggregate function
          };
        })
        .filter(Boolean); // Remove null entries (records without createdTimestamp)
      // Aggregate with username-resolved records
      return aggregate(recordsWithUsernames);
    },
    webAppLookup: ({ webApps }) => buildWebAppLookup(webApps),
    pageViewSummary: (state, getters) => {
      const lookup = getters.webAppLookup;
      const pageViews = getters.filteredPageViews;
      const totalViews = pageViews.length;
      const totalDurationMs = pageViews.reduce((sum, pv) => sum + (pv.durationMs || 0), 0);
      const totalActiveMs = pageViews.reduce((sum, pv) => sum + (pv.activeMs || 0), 0);
      const uniqueUsers = new Set(pageViews.map((pv) => String(pv.userId))).size;
      const avgDurationMs = totalViews > 0 ? Math.round(totalDurationMs / totalViews) : 0;

      // Find most visited page
      const pageCounts = {};
      pageViews.forEach((pv) => {
        const info = resolvePageInfo(pv.URI, lookup, pv.pageName);
        const key = (info && info.pageName) || pv.pageName || pv.URI || 'unknown';
        pageCounts[key] = (pageCounts[key] || 0) + 1;
      });
      const mostVisitedPage = Object.keys(pageCounts)
        .sort((a, b) => pageCounts[b] - pageCounts[a])[0] || '-';

      return {
        totalViews,
        totalDurationMs,
        totalActiveMs,
        uniqueUsers,
        avgDurationMs,
        mostVisitedPage,
      };
    },
    pageViewsByPage: (state, getters) => {
      const lookup = getters.webAppLookup;
      const moduleLookup = getters.webAppModuleLookup;
      const descLookup = getters.webAppDescriptionLookup;
      const pageViews = getters.filteredPageViews;
      const byPage = {};
      pageViews.forEach((pv) => {
        const info = resolvePageInfo(pv.URI, lookup, pv.pageName);
        const uri = pv.URI || '';
        const noSlash = uri.startsWith('/') ? uri.substring(1) : uri;
        const moduleDesc = moduleLookup[uri]
          || moduleLookup[noSlash]
          || moduleLookup[`/${noSlash}`]
          || (info && info.appName)
          || normalizeAppName(pv.app);
        const webAppDesc = descLookup[uri]
          || descLookup[noSlash]
          || descLookup[`/${noSlash}`]
          || (info && info.pageName)
          || pv.pageName
          || '-';
        // Group by (app, module) so that sub-paths resolving to the same
        // App/Dashboard + Module pair are aggregated into a single row.
        const key = `${moduleDesc}||${webAppDesc}`;
        if (!byPage[key]) {
          byPage[key] = {
            app: moduleDesc,
            module: webAppDesc,
            views: 0,
            totalDurationMs: 0,
            totalActiveMs: 0,
          };
        }
        byPage[key].views += 1;
        byPage[key].totalDurationMs += (pv.durationMs || 0);
        byPage[key].totalActiveMs += (pv.activeMs || 0);
      });
      return Object.values(byPage).map((p) => ({
        ...p,
        avgDurationMs: p.views > 0 ? Math.round(p.totalDurationMs / p.views) : 0,
      }));
    },
    pageViewsByUser: ({ userCache }, getters) => {
      const pageViews = getters.filteredPageViews;
      const byUser = {};
      pageViews.forEach((pv) => {
        const uid = String(pv.userId);
        if (!byUser[uid]) {
          const user = userCache[uid];
          byUser[uid] = {
            userId: uid,
            user: user ? user.username : uid,
            views: 0,
            totalDurationMs: 0,
            totalActiveMs: 0,
          };
        }
        byUser[uid].views += 1;
        byUser[uid].totalDurationMs += (pv.durationMs || 0);
        byUser[uid].totalActiveMs += (pv.activeMs || 0);
      });
      return Object.values(byUser);
    },
    pageUserDurationMatrix: ({ userCache }, getters) => {
      const lookup = getters.webAppLookup;
      const moduleLookup = getters.webAppModuleLookup;
      const descLookup = getters.webAppDescriptionLookup;
      const pageViews = getters.filteredPageViews;

      // Accumulate duration per (module label, userId) pair — same grouping as pageViewsByPage
      const matrix = {};
      pageViews.forEach((pv) => {
        const info = resolvePageInfo(pv.URI, lookup, pv.pageName);
        const uri = pv.URI || '';
        const noSlash = uri.startsWith('/') ? uri.substring(1) : uri;
        const moduleDesc = moduleLookup[uri]
          || moduleLookup[noSlash]
          || moduleLookup[`/${noSlash}`]
          || (info && info.appName)
          || normalizeAppName(pv.app);
        const webAppDesc = descLookup[uri]
          || descLookup[noSlash]
          || descLookup[`/${noSlash}`]
          || (info && info.pageName)
          || pv.pageName
          || '-';
        const pageKey = `${moduleDesc}||${webAppDesc}`;
        const pageLabel = webAppDesc;
        const uid = String(pv.userId);
        const matrixKey = `${pageKey}||${uid}`;

        if (!matrix[matrixKey]) {
          const user = userCache[uid];
          matrix[matrixKey] = {
            pageKey,
            pageLabel,
            userId: uid,
            userName: user ? user.username : uid,
            totalDurationMs: 0,
          };
        }
        matrix[matrixKey].totalDurationMs += (pv.activeMs || 0);
      });

      // Derive sorted axis labels
      const pageSet = new Map();
      const userSet = new Map();
      Object.values(matrix).forEach(({ pageKey, pageLabel, userId, userName }) => {
        if (!pageSet.has(pageKey)) pageSet.set(pageKey, pageLabel);
        if (!userSet.has(userId)) userSet.set(userId, userName);
      });

      const pages = Array.from(pageSet.entries()).map(([key, label]) => ({ key, label }));
      const users = Array.from(userSet.entries()).map(([key, label]) => ({ key, label }));

      // Build [pageIndex, userIndex, durationMs] points for Highcharts heatmap
      const points = Object.values(matrix).map((cell) => {
        const xi = pages.findIndex((p) => p.key === cell.pageKey);
        const yi = users.findIndex((u) => u.key === cell.userId);
        return [xi, yi, cell.totalDurationMs];
      });

      return { pages, users, points };
    },
  },
});

