import Vue from 'vue';
import configMixin from './mixins/configMixin';
import appConfig from './config/appConfig';

Vue.config.productionTip = false;

// Register global configuration mixin
Vue.mixin(configMixin);

async function bootstrap() {
  console.log('Runtime app config:');
  console.log('enableRealApi:', appConfig.isRealApiEnabled());
  console.log('enableMockData:', appConfig.isMockDataEnabled());
  console.log('apiBaseUrl:', appConfig.getApiBaseUrl());
  console.log('platformCustomerId:', appConfig.getPlatformCustomerId());
  console.log('platformUserId:', appConfig.getPlatformUserId());
  console.log('currency:', appConfig.getCurrency());
  console.log('locale:', appConfig.getLocale());

  const [
    { default: App },
    { default: router },
    { default: store },
    { default: vuetify },
    { BillingAppConfigService, BusinessHoursService },
  ] = await Promise.all([
    import('./App.vue'),
    import('./router'),
    import('./store'),
    import('./plugins/vuetify'),
    import('./services'),
  ]);

  appConfig.setParentStore(store);

  if (BusinessHoursService?.applyTimezoneConfig) {
    try {
      const timezone = await BusinessHoursService.applyTimezoneConfig();
      if (timezone) {
        console.log('Business hours timezone loaded before app mount:', timezone);
      }
    } catch (error) {
      console.warn('Failed to load business hours timezone before app mount:', error);
    }
  }

  if (BillingAppConfigService?.getActiveConfig) {
    try {
      const billingConfig = await BillingAppConfigService.getActiveConfig();
      if (billingConfig) {
        appConfig.setBillingAppConfig(billingConfig);
        console.log('Billing app config loaded before app mount:', billingConfig);
      }
    } catch (error) {
      console.warn('Failed to load billing app config before app mount:', error);
    }
  }

  new Vue({
    router,
    store,
    vuetify,
    render: (h) => h(App),
  }).$mount('#app');
}

bootstrap();
