import Vue from 'vue';
import OasHome from '@shopworx/oas-home';
import UserDashboard from '@shopworx/user-dashboard';
import ReportViewer from '@shopworx/report-viewer';
import Curing from '@shopworx/curing';
import Inflation from '@shopworx/inflation';
import Deflation from '@shopworx/deflation';
import TireBuilding from '@shopworx/tire-building';
import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(OasHome, {
  router,
  store,
  i18n,
});

Vue.use(UserDashboard, {
  router,
  store,
  i18n,
});

Vue.use(ReportViewer, {
  router,
  store,
  i18n,
});

Vue.use(Curing, {
  router,
  store,
  i18n,
});

Vue.use(Deflation, {
  router,
  store,
  i18n,
});

Vue.use(Inflation, {
  router,
  store,
  i18n,
});

Vue.use(TireBuilding, {
  router,
  store,
  i18n,
});
