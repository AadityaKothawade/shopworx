import routes from './src/indorama-machine-dashboard-routes';
import store from './src/indorama-machine-dashboard-store';
import './src/plugins/highcharts';

function loadLocaleMessages(i18nInstance) {
  const locales = require.context('./src/locales', true, /[A-Za-z0-9-_,\s]+\.json$/i);
  locales.keys().forEach((key) => {
    const matched = key.match(/([A-Za-z0-9-_]+)\./i);
    if (matched && matched.length > 1) {
      const locale = matched[1];
      i18nInstance.mergeLocaleMessage(locale, locales(key));
    }
  });
}

export default {
  install(Vue, options) {
    const routerData = options.router.options.routes.find((r) => r.path === '/d');
    routerData.children = routes;
    options.router.addRoutes([routerData]);
    options.store.registerModule('indoramaMachineDashboard', store);
    loadLocaleMessages(options.i18n);
  },
};
