import Vue from 'vue';
import ParameterConfigurationMes from '@shopworx/parameter-configuration-mes';
import MaterialManagement from '@shopworx/material-management';
import Admin from '@shopworx/admin';
import Cron from '@shopworx/cron';
import calibrationApp from '@shopworx/calibration-app';
import Masters from '@shopworx/masters';
import ProductionPlanning from '@shopworx/production-planning';
import ProductionLog from '@shopworx/production-log';
import DowntimeLog from '@shopworx/downtime-log';
import RecipeManagement from '@shopworx/recipe-management';
import RoadmapManagement from '@shopworx/roadmap-management';
import PackagingManagement from '@shopworx/packaging-management';
import ProductionProcess from '@shopworx/production-process';
import ProductionLayoutMes from '@shopworx/production-layout-mes';
import ProductManagement from '@shopworx/product-management';
import ReworkOperation from '@shopworx/rework-operation';
import DataVisualizer from '@shopworx/data-visualizer';
import ProcessVisualizer from '@shopworx/process-visualizer';
import TraceabilityApp from '@shopworx/traceability-app';
import NgCodeConfiguration from '@shopworx/ng-code-configuration';
import ProductionImage from '@shopworx/production-image';
import ReportViewer from '@shopworx/report-viewer';
import Setup from '@shopworx/setup';
import Spc from '@shopworx/spc';
import UserDashboard from '@shopworx/user-dashboard';
import OrderManagement from '@shopworx/order-management';
import ModelManagement from '@shopworx/model-management';
import ManualInbound from '@shopworx/manual-inbound';
import ManualOutbound from '@shopworx/manual-outbound';
import StockTaking from '@shopworx/stock-taking';
import Solution from '@shopworx/solution';
import Operator from '@shopworx/operator';
import MaintenancePlan from '@shopworx/maintenance-plan';
import MaintenanceTask from '@shopworx/maintenance-task';
import ProductionLayoutSF from '@shopworx/production-layout-sf';
import ProductionPlanningCamso from '@shopworx/production-planning-camso';
import ManpowerLog from '@shopworx/manpower-log';
import GanttAnalysis from '@shopworx/gantt-analysis';
import Machine from '@shopworx/machine';
import SmgMaintenanceTask from '@shopworx/smg-maintenance-task';
import SmgInventory from '@shopworx/smg-inventory';
import EquipmentStopBreakdown from '@shopworx/equipment-stop-breakdown';
import CycletimeAnalysis from '@shopworx/cycletime-analysis';
import MaterialFaultAnalysis from '@shopworx/material-fault-analysis';
import ToolChange from '@shopworx/toolchange-app';
import store from './store';
import router from './router';
import i18n from './i18n';

Vue.use(ParameterConfigurationMes, {
  router,
  store,
  i18n,
});
Vue.use(DataVisualizer, {
  router,
  store,
  i18n,
});
Vue.use(ProcessVisualizer, {
  router,
  store,
  i18n,
});
Vue.use(MaterialManagement, {
  router,
  store,
  i18n,
});
Vue.use(Admin, {
  router,
  store,
  i18n,
});
Vue.use(TraceabilityApp, {
  router,
  store,
  i18n,
});
Vue.use(RoadmapManagement, {
  router,
  store,
  i18n,
});

Vue.use(PackagingManagement, {
  router,
  store,
  i18n,
});

Vue.use(ProductionProcess, {
  router,
  store,
  i18n,
});

Vue.use(ProductManagement, {
  router,
  store,
  i18n,
});
Vue.use(RecipeManagement, {
  router,
  store,
  i18n,
});
Vue.use(OrderManagement, {
  router,
  store,
  i18n,
});
Vue.use(Masters, {
  router,
  store,
  i18n,
});
Vue.use(ProductionPlanning, {
  router,
  store,
  i18n,
});
Vue.use(ProductionLog, {
  router,
  store,
  i18n,
});

Vue.use(DowntimeLog, {
  router,
  store,
  i18n,
});

Vue.use(ReportViewer, {
  router,
  store,
  i18n,
});
Vue.use(Setup, {
  router,
  store,
  i18n,
});
Vue.use(Spc, {
  router,
  store,
  i18n,
});
Vue.use(UserDashboard, {
  router,
  store,
  i18n,
});

Vue.use(NgCodeConfiguration, {
  router,
  store,
  i18n,
});

Vue.use(ReworkOperation, {
  router,
  store,
  i18n,
});

Vue.use(ProductionImage, {
  router,
  store,
  i18n,
});

Vue.use(ModelManagement, {
  router,
  store,
  i18n,
});

Vue.use(ProductionLayoutMes, {
  router,
  store,
  i18n,
});

Vue.use(Solution, {
  router,
  store,
  i18n,
});

Vue.use(Operator, {
  router,
  store,
  i18n,
});

Vue.use(Machine, {
  router,
  store,
  i18n,
});

Vue.use(MaintenancePlan, {
  router,
  store,
  i18n,
});

Vue.use(MaintenanceTask, {
  router,
  store,
  i18n,
});

Vue.use(Cron, {
  router,
  store,
  i18n,
});

Vue.use(ProductionLayoutSF, {
  router,
  store,
  i18n,
});

Vue.use(ManualInbound, {
  router,
  store,
  i18n,
});

Vue.use(ManualOutbound, {
  router,
  store,
  i18n,
});

Vue.use(StockTaking, {
  router,
  store,
  i18n,
});

Vue.use(calibrationApp, {
  router,
  store,
  i18n,
});

Vue.use(ProductionPlanningCamso, {
  router,
  store,
  i18n,
});

Vue.use(ManpowerLog, {
  router,
  store,
  i18n,
});

Vue.use(GanttAnalysis, {
  router,
  store,
  i18n,
});

Vue.use(SmgMaintenanceTask, {
  router,
  store,
  i18n,
});

Vue.use(EquipmentStopBreakdown, {
  router,
  store,
  i18n,
});

Vue.use(MaterialFaultAnalysis, {
  router,
  store,
  i18n,
});

Vue.use(ToolChange, {
  router,
  store,
  i18n,
});

Vue.use(SmgInventory, {
  router,
  store,
  i18n,
});

Vue.use(CycletimeAnalysis, {
  router,
  store,
  i18n,
});
