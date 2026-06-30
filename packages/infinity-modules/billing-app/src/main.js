import Vue from 'vue';
import configMixin from './mixins/configMixin';
import appConfig from './config/appConfig';

Vue.config.productionTip = false;

// Register global configuration mixin
Vue.mixin(configMixin);

async function bootstrap() {
  try {
    const configUrls = [];

    if (typeof window !== 'undefined') {
      configUrls.push(new URL('config.json', window.location.href).toString());
      configUrls.push(new URL('/config.json', window.location.origin).toString());
    }

    const uniqueConfigUrls = [...new Set(configUrls)];
    let runtimeConfigLoaded = false;

    for (const configUrl of uniqueConfigUrls) {
      const response = await fetch(configUrl, { cache: 'no-store' });

      if (response.ok) {
        const runtimeConfig = await response.json();
        appConfig.setRuntimeConfig(runtimeConfig);
        console.log('Runtime config loaded from:', configUrl);
        console.log('Runtime config loaded:', runtimeConfig);
        runtimeConfigLoaded = true;
        break;
      }
    }

    if (!runtimeConfigLoaded) {
      console.warn('Runtime config not found, using built-in defaults.');
    }
  } catch (error) {
    console.warn('Failed to load runtime config:', error);
  }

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
  ] = await Promise.all([
    import('./App.vue'),
    import('./router'),
    import('./store'),
    import('./plugins/vuetify'),
  ]);

  new Vue({
    router,
    store,
    vuetify,
    render: (h) => h(App),
  }).$mount('#app');
}

bootstrap();
