import Vue from 'vue';
import ReportViewer from '@shopworx/report-viewer';
import Rework from '@shopworx/rework';
import Curing from '@shopworx/curing';
import TreadRolling from '@shopworx/tread-rolling';
import TireBuilding from '@shopworx/tire-building';
import PlanExecution from '@shopworx/plan-execution';
import DowntimeLog from '@shopworx/downtime-log';
import CellScanning from '@shopworx/cell-scanning';
import ProductionLog from '@shopworx/production-log';
import MachineManpower from '@shopworx/machine-manpower';
import AssemblyProduction from '@shopworx/assembly-production';
import UserDashboard from '@shopworx/user-dashboard';
import Checklist from '@shopworx/checklist';
import ClwQualityGate from '@shopworx/clw-quality-gate';
import OcvCellSorting from '@shopworx/ocv-cell-sorting';
import EOLTesting from '@shopworx/eol-testing';
import PlanExecutionVista from '@shopworx/plan-execution-vista';
import GenerateDispenserNumber from '@shopworx/generate-dispenser-number';
import BomDisplay from '@shopworx/bom-display';
import DelayObservation from '@shopworx/delay-observation';
import VoltageIRTesting from '@shopworx/voltage-ir-testing';
import PlanExecutionTaco from '@shopworx/plan-execution-taco';
import ocvManualCellSorting from '@shopworx/ocv-manual-cell-sorting';
import ALTTesting from '@shopworx/alt-testing';
import ConcernList from '@shopworx/concern-list';
import UTMTesting from '@shopworx/utm-testing';
import ALTPhotoApp from '@shopworx/alt-photo-app';
import ALTImagePreviewApp from '@shopworx/alt-image-preview-app';
import BatteryPackAssembly from '@shopworx/battery-pack-assembly';
import BatteryModuleAssembly from '@shopworx/battery-module-assembly';
import BatteryPackAssemblyQualityGate from '@shopworx/battery-pack-assembly-quality-gate';
import BatteryModuleQualityGate from '@shopworx/battery-module-quality-gate';
import PDITesting from '@shopworx/pdi-testing';
import PlwQualityGate from '@shopworx/plw-quality-gate';
import BatteryPackAssemblyStn2 from '@shopworx/battery-pack-assembly-stn-2';
import BatteryPackModulelinking from '@shopworx/battery-pack-modulelinking';
import QualityGate from '@shopworx/quality-gate';
import EOLQualityGate from '@shopworx/eol-quality-gate';
import MissingSerialNumber from '@shopworx/missing-serial-number';
import ProductionStoreDelux from '@shopworx/production-store-delux';
import ProductionDelux from '@shopworx/production-delux';
import AssemblyPlanInputDelux from '@shopworx/assembly-plan-input-delux';
import RejectionDelux from '@shopworx/rejection-delux';
import ReprintingDelux from '@shopworx/reprinting-delux';
import EtchingMachine from '@shopworx/etching-machine';
import sop from '@shopworx/sop';
import TrayAssembly from '@shopworx/tray-assembly';
import BatteryPackDispatch from '../../oas-modules/battery-pack-dispatch';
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

Vue.use(MissingSerialNumber, {
  router,
  store,
  i18n,
});

Vue.use(ProductionStoreDelux, {
  router,
  store,
  i18n,
});

Vue.use(ProductionDelux, {
  router,
  store,
  i18n,
});

Vue.use(AssemblyPlanInputDelux, {
  router,
  store,
  i18n,
});

Vue.use(RejectionDelux, {
  router,
  store,
  i18n,
});

Vue.use(ReprintingDelux, {
  router,
  store,
  i18n,
});

Vue.use(EtchingMachine, {
  router,
  store,
  i18n,
});

Vue.use(sop, {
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

Vue.use(ProductionLog, {
  router,
  store,
  i18n,
});

Vue.use(MachineManpower, {
  router,
  store,
  i18n,
});

Vue.use(UserDashboard, {
  router,
  store,
  i18n,
});

Vue.use(CellScanning, {
  router,
  store,
  i18n,
});

Vue.use(AssemblyProduction, {
  router,
  store,
  i18n,
});

Vue.use(VoltageIRTesting, {
  router,
  store,
  i18n,
});

Vue.use(ClwQualityGate, {
  router,
  store,
  i18n,
});

Vue.use(Checklist, {
  router,
  store,
  i18n,
});

Vue.use(OcvCellSorting, {
  router,
  store,
  i18n,
});

Vue.use(EOLTesting, {
  router,
  store,
  i18n,
});

Vue.use(ALTTesting, {
  router,
  store,
  i18n,
});

Vue.use(ConcernList, {
  router,
  store,
  i18n,
});

Vue.use(UTMTesting, {
  router,
  store,
  i18n,
});

Vue.use(ALTPhotoApp, {
  router,
  store,
  i18n,
});

Vue.use(ALTImagePreviewApp, {
  router,
  store,
  i18n,
});

Vue.use(BatteryPackAssembly, {
  router,
  store,
  i18n,
});

Vue.use(BatteryPackDispatch, {
  router,
  store,
  i18n,
});

Vue.use(BatteryModuleAssembly, {
  router,
  store,
  i18n,
});

Vue.use(BatteryPackAssemblyStn2, {
  router,
  store,
  i18n,
});

Vue.use(BatteryPackModulelinking, {
  router,
  store,
  i18n,
});

Vue.use(PDITesting, {
  router,
  store,
  i18n,
});

Vue.use(BatteryPackAssemblyQualityGate, {
  router,
  store,
  i18n,
});

Vue.use(BatteryModuleQualityGate, {
  router,
  store,
  i18n,
});

Vue.use(PlwQualityGate, {
  router,
  store,
  i18n,
});

Vue.use(PlanExecutionVista, {
  router,
  store,
  i18n,
});

Vue.use(GenerateDispenserNumber, {
  router,
  store,
  i18n,
});

Vue.use(BomDisplay, {
  router,
  store,
  i18n,
});

Vue.use(DelayObservation, {
  router,
  store,
  i18n,
});

Vue.use(OcvCellSorting, {
  router,
  store,
  i18n,
});

Vue.use(PlanExecutionTaco, {
  router,
  store,
  i18n,
});

Vue.use(ocvManualCellSorting, {
  router,
  store,
  i18n,
});

Vue.use(QualityGate, {
  router,
  store,
  i18n,
});

Vue.use(EOLQualityGate, {
  router,
  store,
  i18n,
});

Vue.use(TrayAssembly, {
  router,
  store,
  i18n,
});
