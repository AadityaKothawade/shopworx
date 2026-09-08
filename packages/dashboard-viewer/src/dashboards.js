import Vue from 'vue';
import LiveShopfloor from '@shopworx/live-shopfloor';
import CamsoDashboard from '@shopworx/camso-dashboard';
import CarcassDashboard from '@shopworx/carcass-dashboard';
import CarcassWeightVariationDashboard from '@shopworx/carcass-weight-variation-dashboard';
import EnergyDashboard from '@shopworx/energy-dashboard';
import FlowDashboard from '@shopworx/flow-dashboard';
import MaintenanceDashboard from '@shopworx/maintenance-dashboard';
import PoProductionDashboard from '@shopworx/po-production-dashboard';
import ProcessDashboard from '@shopworx/process-dashboard';
import RealtimeStatusDashboard from '@shopworx/realtime-status-dashboard';
import AssemblyDashboard from '@shopworx/assembly-dashboard';
import VistaProductionDashboard from '@shopworx/vista-production-dashboard';
import DoverProductionDashboard from '@shopworx/dover-production-dashboard';
import DoverPlantMetricsDashboard from '@shopworx/dover-plant-metrics-dashboard';
import CylinderBlockDashboard from '@shopworx/cylinder-block-dashboard';
import DoverProductivityMetricsDashboard from '@shopworx/dover-productivity-metrics-dashboard';
import BottleneckMachineTvDashboard from '@shopworx/bottleneck-machine-tv-dashboard';
import TacoQualityDashboard from '@shopworx/taco-quality-dashboard';
import TacoOfficeTvDashboard from '@shopworx/taco-office-tv-dashboard';
import TacoProductionDashboard from '@shopworx/taco-production-dashboard';
import VistaUtilityDashboard from '@shopworx/vista-utility-dashboard';
import DljmUtilityDashboard from '@shopworx/dljm-utility-dashboard';
import emsDashboard from '@shopworx/ems-dashboard';
import AssemblyHourlyDashboard from '../../dashboards/assembly-hourly-dashboard';
import MachineStatusDashboard from '../../dashboards/machine-status-dashboard';
import MultisiteDashboard from '../../dashboards/multisite-dashboard';
import SOPDashboard from '../../dashboards/sop-dashboard';
import LineDashboard from '../../dashboards/line-dashboard';
import cellwiseDowntimeDashboard from '../../dashboards/cellwise-downtime-dashboard';
import cellwiseQualityDashboard from '../../dashboards/cellwise-quality-dashboard';
import cellwiseProductionDashboard from '../../dashboards/cellwise-production-dashboard';
import SingleMachineDashboard from '../../dashboards/single-machine-dashboard';
import EnergyTrendDashboard from '../../dashboards/energy-trend-dashboard';
import ProductionPerformanceDashboard from '../../dashboards/production-performance-dashboard';

import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(LiveShopfloor, {
  router,
  store,
  i18n,
});

Vue.use(SingleMachineDashboard, {
  router,
  store,
  i18n,
});

Vue.use(CamsoDashboard, {
  router,
  store,
  i18n,
});

Vue.use(CarcassDashboard, {
  router,
  store,
  i18n,
});

Vue.use(EnergyDashboard, {
  router,
  store,
  i18n,
});

Vue.use(FlowDashboard, {
  router,
  store,
  i18n,
});

Vue.use(MaintenanceDashboard, {
  router,
  store,
  i18n,
});

Vue.use(PoProductionDashboard, {
  router,
  store,
  i18n,
});

Vue.use(ProcessDashboard, {
  router,
  store,
  i18n,
});

Vue.use(MachineStatusDashboard, {
  router,
  store,
  i18n,
});

Vue.use(MultisiteDashboard, {
  router,
  store,
  i18n,
});

Vue.use(SOPDashboard, {
  router,
  store,
  i18n,
});

Vue.use(RealtimeStatusDashboard, {
  router,
  store,
  i18n,
});

Vue.use(AssemblyDashboard, {
  router,
  store,
  i18n,
});

Vue.use(CarcassWeightVariationDashboard, {
  router,
  store,
  i18n,
});

Vue.use(VistaProductionDashboard, {
  router,
  store,
  i18n,
});

Vue.use(VistaUtilityDashboard, {
  router,
  store,
  i18n,
});

Vue.use(LineDashboard, {
  router,
  store,
  i18n,
});

Vue.use(DoverProductionDashboard, {
  router,
  store,
  i18n,
});

Vue.use(AssemblyHourlyDashboard, {
  router,
  store,
  i18n,
});

Vue.use(DoverPlantMetricsDashboard, {
  router,
  store,
  i18n,
});

Vue.use(DoverProductivityMetricsDashboard, {
  router,
  store,
  i18n,
});

Vue.use(TacoQualityDashboard, {
  router,
  store,
  i18n,
});

Vue.use(TacoProductionDashboard, {
  router,
  store,
  i18n,
});

Vue.use(DljmUtilityDashboard, {
  router,
  store,
  i18n,
});

Vue.use(TacoOfficeTvDashboard, {
  router,
  store,
  i18n,
});

Vue.use(CylinderBlockDashboard, {
  router,
  store,
  i18n,
});

Vue.use(BottleneckMachineTvDashboard, {
  router,
  store,
  i18n,
});

Vue.use(cellwiseDowntimeDashboard, {
  router,
  store,
  i18n,
});

Vue.use(cellwiseQualityDashboard, {
  router,
  store,
  i18n,
});

Vue.use(cellwiseProductionDashboard, {
  router,
  store,
  i18n,
});

Vue.use(emsDashboard, {
  router,
  store,
  i18n,
});

Vue.use(EnergyTrendDashboard, {
  router,
  store,
  i18n,
});

Vue.use(ProductionPerformanceDashboard, {
  router,
  store,
  i18n,
});
