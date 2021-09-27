import AuthService from '@shopworx/services/api/auth.service';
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
    isConnected: true,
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
    setIsConnected: set('isConnected'),
  },
  actions: {
    getServerTime: async ({ commit, rootState }) => {
      const { sessionId } = rootState.auth;
      try {
        const { data } = await AuthService.getServerTime(sessionId);
        if (data && data.results) {
          return true;
        }
      } catch (e) {
        commit('setIsConnected', false);
        return false;
      }
      commit('setIsConnected', false);
      return false;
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
