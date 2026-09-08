import theme from './store/modules/theme';

export default ({
  namespaced: true,
  state: {
    mtd: {
      billing: {
        billAmount: null,
        billingPeriod: '',
        htMeterReading: 0,
        currency: '',
      },
      diesel: {
        totalLitres: 0,
        totalKwh: 0,
        efficiency: 0,
        dailyConsumption: [],
      },
      analysis: {
        meterReadings: {
          ht: 0,
          lt: 0,
          transformerLoss: 0,
        },
        sourceBreakdown: {
          lt: 0,
          dg: 0,
          solar: 0,
        },
      },
    },
    live: {
      timestamp: new Date().toISOString(),
      sources: {
        lt: { value: 0, percentage: 0 },
        dg: { value: 0, percentage: 0 },
        solar: { value: 0, percentage: 0 },
      },
      totalEnergy: 0,
    },
    ytd: {
      year: new Date().getFullYear(),
      monthlyData: [],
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
  },

  mutations: {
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
  },

  actions: {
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

        const activeSite = rootState.user.activeSite || rootState.user.me?.activeSiteId;
        if (!activeSite) {
          throw new Error('Active site is not available for Energy Trend Dashboard');
        }

        const dateRanges = energyApi.calculateDateRanges();
        const payload = {
          startdate: dateRanges.dayStart,
          enddate: dateRanges.dayEnd,
          startmonthdate: dateRanges.monthStart,
          endmonthdate: dateRanges.monthEnd,
          startyeardate: dateRanges.yearStart,
          endyeardate: dateRanges.yearEnd,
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
        const response = energyApi.buildDashboardResponse({ reportData });

        if (response.data) {
        // Commit data to store
          if (response.data.mtd) {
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
    },

    /**
   * Stop live data polling
   * @param {Object} context - Vuex action context
   */
    stopLiveDataPolling({ commit, state }) {
      if (state.pollingInterval) {
        clearInterval(state.pollingInterval);
        commit('CLEAR_POLLING_INTERVAL');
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

    clearError({ commit }, type) {
      commit('CLEAR_ERROR', type);
    },

    clearAllErrors({ commit }) {
      commit('CLEAR_ALL_ERRORS');
    },

    async initializeDashboard({ dispatch }, options = {}) {
      const {
        enablePolling = true,
        pollingInterval = 30000,
      } = options;

      try {
        await dispatch('fetchDashboardData');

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

    cleanupDashboard({ dispatch, commit }) {
      dispatch('stopLiveDataPolling');

      commit('CLEAR_ALL_ERRORS');
    },
  },

  getters: {
    isLoading: (state) => (type) => state.loading[type] || false,
    isAnyLoading: (state) => Object.values(state.loading).some((loading) => loading),

    hasError: (state) => (type) => !!state.errors[type],
    getError: (state) => (type) => state.errors[type],
    hasAnyError: (state) => Object.values(state.errors).some((error) => !!error),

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

    liveData: (state) => state.live,
    liveEnergySources: (state) => state.live.sources,
    liveTotalEnergy: (state) => state.live.totalEnergy,

    ytdData: (state) => state.ytd,
    ytdMonthlyData: (state) => state.ytd.monthlyData,
    currentYear: (state) => state.ytd.year,

    lastDataFetch: (state) => state.lastDataFetch,
    isPolling: (state) => !!state.pollingInterval,
  },

  modules: {
    theme,
  },
});
