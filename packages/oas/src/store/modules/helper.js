import AuthService from '@shopworx/services/api/auth.service';
import ElementService from '@shopworx/services/api/element.service';
import LocaleService from '@shopworx/services/util/locale.service';
import { set, toggle } from '@shopworx/services/util/store.helper';
import i18n from '../../i18n';
import AG_GRID_LOCALE_EN from '../../plugins/ag-grid-locale/locale.en';
import AG_GRID_LOCALE_CN from '../../plugins/ag-grid-locale/locale.cn';
import { onQRCodeScan } from '../../oasLoader';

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
    avatars: [
      'beam',
      'bauhaus',
      'pixel',
      'ring',
    ],
    currentAvatar: '',
    currentLocale: LocaleService.getLocale(),
    isDark: null,
    insightsDrawer: false,
    extendedHeader: false,
    oasLoading: false,
    isConnected: true,
    serverTime: new Date().getTime(),
    selectedAsset: null,
    selectedSubAsset: null,
    selectedSubMachine: null,
    selectedOperator: null,
    isContextSet: false,
    contextDialog: false,
    assetKey: null,
    customerLogo: null,
    helperMachine: {},
  },
  mutations: {
    setAppConfig: set('appConfig'),
    setAlert: set('alert'),
    setIsSessionValid: set('isSessionValid'),
    setIsDark: set('isDark'),
    toggleIsDark: toggle('isDark'),
    setExtendedHeader: set('extendedHeader'),
    setOasLoading: toggle('oasLoading'),
    setInsightsDrawer: set('insightsDrawer'),
    toggleInsightsDrawer: toggle('insightsDrawer'),
    setIsConnected: set('isConnected'),
    setCurrentLocale: set('currentLocale'),
    setCurrentAvatar: set('currentAvatar'),
    setServerTime: set('serverTime'),
    setSelectedAsset: set('selectedAsset'),
    setSelectedSubAsset: set('selectedSubAsset'),
    setSelectedSubMachine: set('selectedSubMachine'),
    setSelectedOperator: set('selectedOperator'),
    setIsContextSet: set('isContextSet'),
    setContextDialog: set('contextDialog'),
    setAssetKey: set('assetKey'),
    setCustomerLogo: set('customerLogo'),
    setHelperMachine: set('helperMachine'),
  },
  actions: {
    onQRCodeScan: async (_, barcodeScanFun) => {
      onQRCodeScan(barcodeScanFun);
    },
    getServerTime: async ({ commit, rootState }) => {
      const { sessionId } = rootState.auth;
      try {
        const { data } = await AuthService.getServerTime(sessionId);
        if (data && data.results) {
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
    getHelperMachine: async ({ commit }, payload) => {
      try {
        let query = `?query=linename=="${payload.linename}"%26%26machinename=="${payload.machinename}"`;
        query += '&pagenumber=1&pagesize=1';
        const { data } = await ElementService.getRecords(payload.elementName, query);
        if (data && data.results) {
          commit('setHelperMachine', data.results[0] || {});
          return true;
        }
      } catch (e) {
        return false;
      }
      return false;
    },
    getBarcodeVerificationDayThreshold: async (_, payload) => {
      try {
        const { data } = await ElementService.getRecords(payload.elementName, '');
        if (data && data.results) {
          return data.results[0];
        }
      } catch (e) {
        return { day: 10 };
      }
      return { day: 10 };
    },
    getCellScanningBarcodeData: async (_, payload) => {
      try {
        const query = `?query=${payload.key}=="${payload.barcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`;
        const { data } = await ElementService.getRecords(payload.elementName, query);
        if (data && data.results) {
          const {
            customername,
            customer,
            customercode,
            companycode,
            packbarcodestring,
            model,
            moduledescription,
            modulename,
            trial,
            stagedescription,
            vendorname,
            variant,
            drawingno,
            drawingversionno,
          } = data.results[0];
          return {
            customername,
            customer,
            customercode,
            companycode,
            packbarcodestring,
            packbarcode: packbarcodestring,
            modulename,
            model,
            moduledescription,
            trial,
            stagedescription,
            vendorname,
            variant,
            drawingno,
            drawingversionno,
          };
        }
      } catch (e) {
        return false;
      }
      return false;
    },
    getLoginUserNameID: async (_, user) => {
      const { id, firstname, lastname } = user;
      const fullName = `${firstname} ${lastname}`;
      return { userid: id, username: fullName };
    },
    getSchemaAndLabel: async ({ dispatch, state, rootState }, appId) => {
      const { currentLocale } = state;
      await dispatch('webApp/getAppSchema', appId, { root: true });
      const { overrideLabel } = rootState.webApp;
      if (overrideLabel) {
        i18n.mergeLocaleMessage(currentLocale, overrideLabel);
      }
    },
    sendBarcodeScanEvent: async (_, { payload, socketEventName }) => {
      let result = false;
      try {
        const functionName = socketEventName;
        const { status } = await ElementService.postSocket(functionName, payload);
        if (status === 200) {
          result = true;
        }
      } catch (ex) {
        result = false;
      }
      return result;
    },
  },
  getters: {
    primaryLogo: ({ appConfig }) => appConfig.primaryLogo,

    footer: ({ appConfig }) => appConfig.footer,

    primaryText: ({ appConfig }) => appConfig.primaryText,

    isWebView: ({ userAgent }) => userAgent.includes('wv'),

    isIos: ({ userAgent }) => {
      const ids = ['iPhone', 'iPad'];
      return ids.find((id) => userAgent.includes(id));
    },

    agGridLocaleText: () => {
      const { locale } = i18n;
      switch (locale) {
        case 'zhHans':
          return AG_GRID_LOCALE_CN;
        default:
          return AG_GRID_LOCALE_EN;
      }
    },

    agGridTheme: ({ isDark }) => (isDark
      ? 'ag-theme-balham-dark'
      : 'ag-theme-balham'),

    locale: ({ currentLocale }) => {
      if (currentLocale === 'zhHans') {
        return 'zh';
      }
      return currentLocale;
    },
  },
});
