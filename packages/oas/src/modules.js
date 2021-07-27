import Vue from 'vue';
import OasHome from '@shopworx/oas-home';
import ReportViewer from '@shopworx/report-viewer';
import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(OasHome, {
  router,
  store,
  i18n,
});

Vue.use(ReportViewer, {
  router,
  store,
  i18n,
});
