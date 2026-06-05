import AuthService from '@shopworx/services/api/auth.service';
import HourService from '@shopworx/services/api/hour.service';
import { set, toggle } from '@shopworx/services/util/store.helper';

export default ({
  state: {
    appConfig: null,
    version: process.env.VUE_APP_VERSION || '0',
    alert: {
      show: false,
      type: null,
      message: null,
    },
    userAgent: navigator.userAgent,
    isSessionValid: true,
    locales: [
      {
        text: 'English',
        value: 'en',
      },
      {
        text: 'हिन्दी',
        value: 'hi',
      },
      {
        text: '中文',
        value: 'zhHans',
      },
      {
        text: 'ไทย',
        value: 'th',
      },
      {
        text: 'Deutsche',
        value: 'de',
      },
    ],
    isDark: null,
    isFullscreen: false,
    dashboardLoading: false,
    configDrawer: false,
    showHeaderButtons: true,
    showHomeButton: true,
    showBackButton: false,
    isConnected: true,
    serverTime: new Date().getTime(),
    currentShift: null,
  },
  mutations: {
    setAppConfig: set('appConfig'),
    setAlert: set('alert'),
    setIsSessionValid: set('isSessionValid'),
    setIsDark: set('isDark'),
    toggleIsDark: toggle('isDark'),
    setIsFullscreen: set('isFullscreen'),
    setConfigDrawer: set('configDrawer'),
    toggleConfigDrawer: toggle('configDrawer'),
    setDashboardLoading: toggle('dashboardLoading'),
    setShowHeaderButtons: set('showHeaderButtons'),
    setShowHomeButton: set('showHomeButton'),
    setShowBackButton: set('showBackButton'),
    setIsConnected: set('isConnected'),
    setServerTime: set('serverTime'),
    setCurrentShift: set('currentShift'),
  },
  actions: {
    getServerTime: async ({ commit, rootState, dispatch }) => {
      const { sessionId } = rootState.auth;
      try {
        if (!sessionId) {
          commit('setIsConnected', false);
          return false;
        }
        const { data } = await AuthService.getServerTime(sessionId);
        if (data && data.results) {
          await dispatch('getBusinessTime');
          commit('setServerTime', data.results);
          commit('setIsConnected', true);
          return true;
        }
      } catch (e) {
        commit('setIsConnected', false);
        return false;
      }
      commit('setIsConnected', false);
      return false;
    },

    getBusinessTime: async ({ commit, state, dispatch }) => {
      const { serverTime } = state;
      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );
        if (data) {
          commit('setCurrentShift', data.shiftName);
          return true;
        }
      }
      return false;
    },

    getScheduledEnd: async (_, { start, duration }) => {
      const { data } = await HourService.getPlanEndTime(start, duration);
      if (data && data.results) {
        return data.results;
      }
      return start + duration;
    },
  },
  getters: {
    primaryLogo: ({ appConfig }) => appConfig.primaryLogo,

    footer: ({ appConfig }) => appConfig.footer,

    primaryText: ({ appConfig }) => appConfig.primaryText,

    isAndroid: ({ userAgent }) => userAgent.includes('wv'),

    isTV: (_, { isAndroid }, rootState) => {
      const { deviceId } = rootState.dashboard;
      return isAndroid && !!deviceId;
    },
  },
});
