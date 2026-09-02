import { getUrlParam } from './utils/urlParams';
import theme from './store/modules/theme';

const state = {
  mtd: {
    billing: {
      billAmount: 2500000,
      billingPeriod: 'January 2025',
      htMeterReading: 15000,
      currency: '',
    },
    diesel: {
      totalLitres: 450,
      totalKwh: 1800,
      efficiency: 4.0,
      dailyConsumption: [],
    },
    analysis: {
      meterReadings: {
        ht: 15000,
        lt: 14500,
        transformerLoss: 500,
      },
      sourceBreakdown: {
        lt: 14500,
        dg: 1800,
        solar: 2200,
      },
    },
  },
  live: {
    timestamp: new Date().toISOString(),
    sources: {
      lt: { value: 850, percentage: 45.9 },
      dg: { value: 420, percentage: 22.7 },
      solar: { value: 580, percentage: 31.4 },
    },
    totalEnergy: 1850,
  },
  ytd: {
    year: 2024,
    monthlyData: [
      {
        month: 1, monthName: 'January', meterReadings: { ht: 295007, lt: 290000, transformerLoss: 5007 }, sources: { lt: 290000, dg: 24057, solar: 15000 }, billAmount: 4500000, dieselLitres: 6014.25,
      },
      {
        month: 2, monthName: 'February', meterReadings: { ht: 268223, lt: 264000, transformerLoss: 4223 }, sources: { lt: 264000, dg: 18000, solar: 12000 }, billAmount: 4200000, dieselLitres: 4500.0,
      },
      {
        month: 3, monthName: 'March', meterReadings: { ht: 11739, lt: 11000, transformerLoss: 739 }, sources: { lt: 11000, dg: 8000, solar: 5000 }, billAmount: 1800000, dieselLitres: 2000.0,
      },
      {
        month: 4, monthName: 'April', meterReadings: { ht: 302602, lt: 298000, transformerLoss: 4602 }, sources: { lt: 298000, dg: 22000, solar: 18000 }, billAmount: 4800000, dieselLitres: 5500.0,
      },
      {
        month: 5, monthName: 'May', meterReadings: { ht: 176963, lt: 173000, transformerLoss: 3963 }, sources: { lt: 173000, dg: 6731, solar: 14000 }, billAmount: 3200000, dieselLitres: 1682.75,
      },
      {
        month: 6, monthName: 'June', meterReadings: { ht: 200262, lt: 196000, transformerLoss: 4262 }, sources: { lt: 196000, dg: 18914, solar: 16000 }, billAmount: 3800000, dieselLitres: 4728.5,
      },
      {
        month: 7, monthName: 'July', meterReadings: { ht: 237090, lt: 233000, transformerLoss: 4090 }, sources: { lt: 233000, dg: 6460, solar: 13000 }, billAmount: 3600000, dieselLitres: 1615.0,
      },
      {
        month: 8, monthName: 'August', meterReadings: { ht: 318340, lt: 314000, transformerLoss: 4340 }, sources: { lt: 314000, dg: 6280, solar: 19000 }, billAmount: 4100000, dieselLitres: 1570.0,
      },
      {
        month: 9, monthName: 'September', meterReadings: { ht: 270507, lt: 266000, transformerLoss: 4507 }, sources: { lt: 266000, dg: 8169, solar: 17000 }, billAmount: 3900000, dieselLitres: 2042.25,
      },
      {
        month: 10, monthName: 'October', meterReadings: { ht: 447572, lt: 442000, transformerLoss: 5572 }, sources: { lt: 442000, dg: 27310, solar: 21000 }, billAmount: 5200000, dieselLitres: 6827.5,
      },
      {
        month: 11, monthName: 'November', meterReadings: { ht: 320000, lt: 315000, transformerLoss: 5000 }, sources: { lt: 315000, dg: 15000, solar: 18500 }, billAmount: 4300000, dieselLitres: 3750.0,
      },
      {
        month: 12, monthName: 'December', meterReadings: { ht: 285000, lt: 280000, transformerLoss: 5000 }, sources: { lt: 280000, dg: 12000, solar: 16000 }, billAmount: 3700000, dieselLitres: 3000.0,
      },
    ],
  },
  loading: {
    mtd: false,
    live: false,
    ytd: false,
    dashboard: false,
  },
  errors: {
    mtd: null,
    live: null,
    ytd: null,
    dashboard: null,
    api: null,
  },
  pollingInterval: null,
  lastDataFetch: new Date().toISOString(),
};

const mutations = {
  SET_MTD_BILLING(state, billing) {
    state.mtd.billing = { ...state.mtd.billing, ...billing };
  },
  SET_MTD_DIESEL(state, diesel) {
    state.mtd.diesel = { ...state.mtd.diesel, ...diesel };
  },
  SET_MTD_ANALYSIS(state, analysis) {
    state.mtd.analysis = { ...state.mtd.analysis, ...analysis };
  },
  SET_MTD_DATA(state, data) {
    if (data.billing) state.mtd.billing = { ...state.mtd.billing, ...data.billing };
    if (data.diesel) state.mtd.diesel = { ...state.mtd.diesel, ...data.diesel };
    if (data.analysis) state.mtd.analysis = { ...state.mtd.analysis, ...data.analysis };
  },
  SET_LIVE_DATA(state, data) {
    state.live = { ...state.live, ...data };
  },
  SET_YTD_DATA(state, data) {
    state.ytd = { ...state.ytd, ...data };
  },
  SET_LOADING(state, { type, loading }) {
    if (Object.prototype.hasOwnProperty.call(state.loading, type)) {
      state.loading[type] = loading;
    }
  },
  SET_ERROR(state, { type, error }) {
    if (Object.prototype.hasOwnProperty.call(state.errors, type)) {
      state.errors[type] = error;
    }
  },
  CLEAR_ERROR(state, type) {
    if (Object.prototype.hasOwnProperty.call(state.errors, type)) {
      state.errors[type] = null;
    }
  },
  CLEAR_ALL_ERRORS(state) {
    Object.keys(state.errors).forEach((key) => {
      state.errors[key] = null;
    });
  },
  SET_POLLING_INTERVAL(state, intervalId) {
    state.pollingInterval = intervalId;
  },
  CLEAR_POLLING_INTERVAL(state) {
    if (state.pollingInterval) {
      clearInterval(state.pollingInterval);
      state.pollingInterval = null;
    }
  },
  SET_LAST_DATA_FETCH(state, timestamp) {
    state.lastDataFetch = timestamp;
  },
};

const actions = {
  /**
   * Fetch all dashboard data from API
   * @param {Object} context - Vuex action context
   * @param {Object} options - Fetch options
   */
  async fetchDashboardData({ commit, dispatch, rootState }, options = {}) {
    const { silent = false } = options;

    try {
      // Clear previous errors
      commit('CLEAR_ALL_ERRORS');

      // Set loading states
      if (!silent) {
        commit('SET_LOADING', { type: 'dashboard', loading: true });
        commit('SET_LOADING', { type: 'mtd', loading: true });
        commit('SET_LOADING', { type: 'live', loading: true });
        commit('SET_LOADING', { type: 'ytd', loading: true });
      }

      if (!rootState.user?.activeSite) {
        await dispatch('user/getMe', null, { root: true });
      }

      // Import the API service dynamically to avoid circular dependencies
      const { default: energyApi } = await import('./services/energyApi');

      let response;
      if (energyApi.useDummyData) {
        response = await energyApi.getDummyDashboardData();
      } else {
        const activeSite = rootState.user?.activeSite || getUrlParam('siteid');
        const dateRanges = energyApi.calculateDateRanges();
        const payload = {
          startdate: dateRanges.dayStart,
          enddate: dateRanges.dayEnd,
          startmonthdate: dateRanges.monthStart,
          endmonthdate: dateRanges.monthEnd,
          startyeardate: 20260301 || dateRanges.yearStart,
          endyeardate: 20260401 || dateRanges.yearEnd,
          startbilldate: dateRanges.billStart,
          endbilldate: dateRanges.billEnd,
          siteid: activeSite,
        };

        const reportData = await dispatch(
          'report/executeReport',
          {
            reportName: 'cumulativeemsreport',
            payload,
          },
          { root: true },
        );
        response = energyApi.buildDashboardResponse({ reportData });
      }

      if (response.data) {
        // Commit data to store
        if (response.data.mtd) {
          console.log('Committing MTD data:', response.data.mtd);
          commit('SET_MTD_DATA', response.data.mtd);
        }
        if (response.data.live) {
          commit('SET_LIVE_DATA', response.data.live);
        }
        if (response.data.ytd) {
          commit('SET_YTD_DATA', response.data.ytd);
        }

        // Update last fetch timestamp
        commit('SET_LAST_DATA_FETCH', response.timestamp || new Date());
      }

      // Log validation warnings if any
      if (!response.isValid && response.validation?.errors?.length > 0) {
        console.warn('Data validation warnings:', response.validation.errors);
      }

      return response;
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);

      // Set error state
      commit('SET_ERROR', {
        type: 'dashboard',
        error: {
          message: error.message || 'Failed to fetch dashboard data',
          type: error.type || 'fetch_error',
          timestamp: new Date(),
          details: error,
        },
      });

      // Re-throw error for component handling
      throw error;
    } finally {
      // Clear loading states
      if (!silent) {
        commit('SET_LOADING', { type: 'dashboard', loading: false });
        commit('SET_LOADING', { type: 'mtd', loading: false });
        commit('SET_LOADING', { type: 'live', loading: false });
        commit('SET_LOADING', { type: 'ytd', loading: false });
      }
    }
  },

  /**
   * Refresh dashboard data (alias for fetchDashboardData with forceRefresh)
   * @param {Object} context - Vuex action context
   */
  async refreshData({ dispatch }) {
    return dispatch('fetchDashboardData', { forceRefresh: true });
  },

  /**
   * Start polling for live data updates
   * @param {Object} context - Vuex action context
   * @param {Object} options - Polling options
   */
  startLiveDataPolling({ commit, dispatch, state }, options = {}) {
    const {
      interval = 30000, // 30 seconds default
      immediate = true,
    } = options;

    // Stop existing polling if any
    if (state.pollingInterval) {
      dispatch('stopLiveDataPolling');
    }

    // Start new polling interval
    const intervalId = setInterval(async () => {
      try {
        // Fetch data silently (no loading indicators)
        await dispatch('fetchDashboardData', { silent: true });
      } catch (error) {
        console.error('Polling error:', error);
        // Don't stop polling on error, just log it
        commit('SET_ERROR', {
          type: 'live',
          error: {
            message: 'Live data update failed',
            type: 'polling_error',
            timestamp: new Date(),
            details: error,
          },
        });
      }
    }, interval);

    // Store interval ID
    commit('SET_POLLING_INTERVAL', intervalId);

    // Fetch immediately if requested
    if (immediate) {
      dispatch('fetchDashboardData', { silent: false });
    }

    console.log(`Started live data polling with ${interval}ms interval`);
  },

  /**
   * Stop live data polling
   * @param {Object} context - Vuex action context
   */
  stopLiveDataPolling({ commit, state }) {
    if (state.pollingInterval) {
      clearInterval(state.pollingInterval);
      commit('CLEAR_POLLING_INTERVAL');
      console.log('Stopped live data polling');
    }
  },

  /**
   * Handle API errors and update error state
   * @param {Object} context - Vuex action context
   * @param {Object} payload - Error payload
   */
  handleApiError({ commit }, { type, error }) {
    commit('SET_ERROR', {
      type,
      error: {
        message: error.message || 'An error occurred',
        type: error.type || 'unknown_error',
        timestamp: new Date(),
        details: error,
      },
    });
  },

  /**
   * Clear specific error
   * @param {Object} context - Vuex action context
   * @param {string} type - Error to clear
   */
  clearError({ commit }, type) {
    commit('CLEAR_ERROR', type);
  },

  /**
   * Clear all errors
   * @param {Object} context - Vuex action context
   */
  clearAllErrors({ commit }) {
    commit('CLEAR_ALL_ERRORS');
  },

  /**
   * Initialize dashboard - fetch data and start polling
   * @param {Object} context - Vuex action context
   * @param {Object} options - Initialization options
   */
  async initializeDashboard({ dispatch }, options = {}) {
    const {
      enablePolling = true,
      pollingInterval = 30000,
    } = options;

    try {
      // Initial data fetch
      await dispatch('fetchDashboardData');

      // Start polling if enabled
      if (enablePolling) {
        dispatch('startLiveDataPolling', {
          interval: pollingInterval,
          immediate: false, // Already fetched above
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Dashboard initialization failed:', error);
      return { success: false, error };
    }
  },

  /**
   * Cleanup dashboard - stop polling and clear data
   * @param {Object} context - Vuex action context
   */
  cleanupDashboard({ dispatch, commit }) {
    // Stop polling
    dispatch('stopLiveDataPolling');

    // Clear errors
    commit('CLEAR_ALL_ERRORS');

    console.log('Dashboard cleanup completed');
  },
};

const getters = {
  // Loading state getters
  isLoading: (state) => (type) => state.loading[type] || false,
  isAnyLoading: (state) => Object.values(state.loading).some((loading) => loading),

  // Error state getters
  hasError: (state) => (type) => !!state.errors[type],
  getError: (state) => (type) => state.errors[type],
  hasAnyError: (state) => Object.values(state.errors).some((error) => !!error),

  // MTD data getters
  mtdBilling: (state) => state.mtd.billing,
  mtdCurrency: (state) => state.mtd.billing?.currency || '',
  mtdDiesel: (state) => state.mtd.diesel,
  mtdAnalysis: (state) => state.mtd.analysis,
  dieselEfficiency: (state) => {
    const { totalKwh, totalLitres } = state.mtd.diesel;
    return totalLitres && totalLitres > 0 ? totalKwh / totalLitres : 0;
  },
  transformerLoss: (state) => {
    const { ht, lt } = state.mtd.analysis.meterReadings;
    return ht && lt ? ht - lt : 0;
  },

  // Live data getters
  liveData: (state) => state.live,
  liveEnergySources: (state) => state.live.sources,
  liveTotalEnergy: (state) => state.live.totalEnergy,

  // YTD data getters
  ytdData: (state) => state.ytd,
  ytdMonthlyData: (state) => state.ytd.monthlyData,
  currentYear: (state) => state.ytd.year,

  // Utility getters
  lastDataFetch: (state) => state.lastDataFetch,
  isPolling: (state) => !!state.pollingInterval,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
  modules: {
    theme,
  },
};
