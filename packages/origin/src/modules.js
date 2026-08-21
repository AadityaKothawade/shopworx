import Vue from 'vue';
import CustomerAddNew from '@shopworx/customer-add-new';
import CustomerAssets from '@shopworx/customer-assets';
import CustomerData from '@shopworx/customer-data';
import CustomerDeployment from '@shopworx/customer-deployment';
import CustomerSms from '@shopworx/customer-sms';
import CustomerLogoUpload from '@shopworx/customer-logo-upload';
import CustomerSolutions from '@shopworx/customer-solutions';
import CustomerUsers from '@shopworx/customer-users';
import CustomerWebhooks from '@shopworx/customer-webhooks';
import LogManagement from '@shopworx/log-management';
import Dashboards from '@shopworx/dashboards';
import AppUsage from '@shopworx/app-usage';
import Pulse from '@shopworx/pulse';
import ReportGeneration from '@shopworx/origin-report-generation';
import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(CustomerAddNew, {
  router,
  store,
  i18n,
});

Vue.use(CustomerAssets, {
  router,
  store,
  i18n,
});

Vue.use(CustomerData, {
  router,
  store,
  i18n,
});

Vue.use(CustomerDeployment, {
  router,
  store,
  i18n,
});

Vue.use(CustomerSms, {
  router,
  store,
  i18n,
});

Vue.use(CustomerSolutions, {
  router,
  store,
  i18n,
});

Vue.use(CustomerUsers, {
  router,
  store,
  i18n,
});

Vue.use(CustomerWebhooks, {
  router,
  store,
  i18n,
});

Vue.use(LogManagement, {
  router,
  store,
  i18n,
});

Vue.use(AppUsage, {
  router,
  store,
  i18n,
});

Vue.use(CustomerLogoUpload, {
  router,
  store,
  i18n,
});

Vue.use(Dashboards, {
  router,
  store,
  i18n,
});

Vue.use(Pulse, {
  router,
  store,
  i18n,
});

Vue.use(ReportGeneration, {
  router,
  store,
  i18n,
});
