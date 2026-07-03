import routes from './src/billing-app-routes';
import onboardingStore from './src/billing-app-store';
import billingStore from './src/store/modules/billing';
import dgBillingStore from './src/store/modules/dgBilling';
import rateMasterStore from './src/store/modules/rateMaster';
import configMixin from './src/mixins/configMixin';
import appConfig from './src/config/appConfig';
import { refreshApiServices, BusinessHoursService } from './src/services';

const loadBusinessHoursTimezone = async () => {
  if (!BusinessHoursService?.applyTimezoneConfig) {
    return;
  }

  try {
    const timezone = await BusinessHoursService.applyTimezoneConfig();
    if (timezone) {
      console.log('[BillingApp] Business hours timezone loaded:', timezone);
    }
  } catch (error) {
    console.warn('[BillingApp] Failed loading business hours timezone:', error);
  }
};

export default {
  install(Vue, options) {
    appConfig.setParentStore(options.store);
    refreshApiServices();
    loadBusinessHoursTimezone();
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
