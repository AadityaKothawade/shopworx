import routes from './src/billing-app-routes';
import onboardingStore from './src/billing-app-store';
import billingStore from './src/store/modules/billing';
import dgBillingStore from './src/store/modules/dgBilling';
import rateMasterStore from './src/store/modules/rateMaster';
import configMixin from './src/mixins/configMixin';
import appConfig from './src/config/appConfig';
import { refreshApiServices } from './src/services';
import bundledRuntimeConfig from './public/config.json';

const loadRuntimeConfig = async () => {
  if (typeof window === 'undefined') {
    return;
  }

  const configUrls = [
    new URL('config.json', window.location.href).toString(),
    new URL('/config.json', window.location.origin).toString(),
  ];
  const uniqueConfigUrls = [...new Set(configUrls)];
  const configs = await Promise.all(uniqueConfigUrls.map(async (configUrl) => {
    try {
      const response = await fetch(configUrl, { cache: 'no-store' });

      return response.ok
        ? { configUrl, runtimeConfig: await response.json() }
        : null;
    } catch (error) {
      console.warn('[BillingApp] Failed loading runtime config:', configUrl, error);
      return null;
    }
  }));
  const config = configs.find(Boolean);

  if (config) {
    appConfig.setRuntimeConfig(config.runtimeConfig);
    refreshApiServices();
    console.log('[BillingApp] Runtime config loaded from:', config.configUrl);
  }
};

export default {
  install(Vue, options) {
    appConfig.setParentStore(options.store);
    appConfig.setRuntimeConfig(bundledRuntimeConfig);
    refreshApiServices();
    loadRuntimeConfig();
    Vue.mixin(configMixin);
    const routerData = options.router.options.routes.find((r) => r.path === '/');
    routerData.children = routes;
    options.router.addRoutes([routerData]);
    options.store.registerModule('billingApp', onboardingStore);
    options.store.registerModule('billing', billingStore);
    options.store.registerModule('dgBilling', dgBillingStore);
    options.store.registerModule('rateMaster', rateMasterStore);
    if (!options.store.hasModule('billingNotifications')) {
      options.store.registerModule('billingNotifications', {
        namespaced: false,
        actions: {
          showSnackbar({ commit }, { message, color = 'info' }) {
            commit('helper/setAlert', {
              show: true,
              type: color === 'error' ? 'error' : 'success',
              message,
            }, { root: true });
          },
        },
      });
    }
  },
};
