import HighchartsVue from 'highcharts-vue';
import routes from './src/energy-trend-dashboard-routes';
import store from './src/energy-trend-dashboard-store';

import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './src/assets/themes.css';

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
    Vue.use(HighchartsVue);

    const { router, store: rootStore, i18n } = options;

    if (!rootStore.hasModule('energyTrendDashboard')) {
      rootStore.registerModule('energyTrendDashboard', store);
    }

    const dashboardRoute = router.options.routes.find((r) => r.path === '/d');
    if (dashboardRoute) {
      const exists = dashboardRoute.children
        && dashboardRoute.children.some((child) => child.path === 'energy-trend-dashboard');
      if (!exists) {
        dashboardRoute.children = dashboardRoute.children || [];
        dashboardRoute.children.push(...routes);
        router.addRoutes([dashboardRoute]);
      }
    }

    if (i18n) {
      loadLocaleMessages(i18n);
    }
  },
};
