import Vue from 'vue';
import ReportViewer from '@shopworx/report-viewer';
import Rework from '@shopworx/rework';
import Curing from '@shopworx/curing';
import TreadRolling from '@shopworx/tread-rolling';
import TireBuilding from '@shopworx/tire-building';
import PlanExecution from '@shopworx/plan-execution';
import DowntimeLog from '@shopworx/downtime-log';
import AssemblyDowntimeLog from '@shopworx/assembly-downtime-log';
import store from './store';
import router from './router';
import i18n from './i18n';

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

Vue.use(Rework, {
  router,
  store,
  i18n,
});

Vue.use(TreadRolling, {
  router,
  store,
  i18n,
});

Vue.use(TireBuilding, {
  router,
  store,
  i18n,
});

Vue.use(PlanExecution, {
  router,
  store,
  i18n,
});

Vue.use(DowntimeLog, {
  router,
  store,
  i18n,
});

Vue.use(AssemblyDowntimeLog, {
  router,
  store,
  i18n,
});
