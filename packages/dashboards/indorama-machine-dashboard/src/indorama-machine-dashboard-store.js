import moment from 'moment';
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import dashboardConfig from './config/dashboard-config.json';
import dashboardLabels from './locales/en.json';
import {
  getInProgressPlan,
  getLatestTerminalPlan,
  getNextScheduledPlan,
  getScheduledPlansForWindow,
  getTerminalPlans,
} from './service/planning.service';
import {
  getMachineMasterRecords,
  getMachineStatusRecords,
  getShiftLiveShopfloorMachines,
} from './service/machine.service';
import {
  getFirstDefinedValue,
  getFirstPositiveNumber,
  toFiniteNumber,
  toNumberOrZero,
} from './utils/number.util';
import {
  applyNoPlanStatus,
  getActiveSiteId,
  getCurrentMachine,
  getCurrentProduction,
  getShopfloorProduction,
  getStationMachineName,
  isEventForSelectedMachine,
  isSameDate,
  isSameMachineName,
  isSameShift,
  stripLineStationSuffix,
  updateMachineInList,
} from './utils/machine.util';
import {
  hasPlanTimelineStart,
  normalizePlanData,
} from './utils/planning.util';
import buildPlanningEventTimeline from './utils/timeline.util';
import {
  computeMachineStats,
  findMatchingPartMatrix,
  getCavityStatus,
  getCurrentDateScrapTotal,
  getEfficiencyValue,
  getEtaReadFromSources,
  getPlanningNetWeight,
  getTotalResinWeight,
} from './utils/production.util';

const FALLBACK_PRODUCTION_STATIONS = {
  input: 'in',
  output: 'out',
  scrap: 'out',
};

const FALLBACK_CYCLE_TIME = {
  tag: 'cycletimeinms',
  valueField: 'cycletimeinms',
  displayDivisor: 1000,
  queryStation: 'machine',
  purged: false,
  sampling: {
    mode: 'byCycleTime',
    skipRecords: 20,
  },
};

const SELECTED_MACHINE_STORAGE_KEY = 'indoramaMachineDashboard.selectedMachine';

const getDashboard = (config) => (config && config.dashboard ? config.dashboard : {});

const getProductionStations = (config) => {
  const dashboard = getDashboard(config);
  const layoutGrid = dashboard.layoutGrid || [];
  const widgets = layoutGrid.reduce((allWidgets, layout) => (
    allWidgets.concat(layout.widgets || [])
  ), []);

  const productionWidget = widgets.find((widget) => (
    widget.widgetType === 'production'
    || widget.widgetName === 'PRODUCTION STATUS'
    || widget.widgetName === 'PRODUCTION STATUS - Shift'
  ));

  const widgetStations = productionWidget && productionWidget.productionStations
    ? productionWidget.productionStations
    : {};

  const stations = dashboard.productionStations || widgetStations;

  return {
    input: stations.input || FALLBACK_PRODUCTION_STATIONS.input,
    output: stations.output || FALLBACK_PRODUCTION_STATIONS.output,
    scrap: stations.scrap || FALLBACK_PRODUCTION_STATIONS.scrap,
  };
};

const getCycleTimeConfig = (config) => {
  const cycleTime = getDashboard(config).cycleTime || {};
  const sampling = cycleTime.sampling || {};

  return {
    tag: cycleTime.tag || FALLBACK_CYCLE_TIME.tag,
    valueField: cycleTime.valueField || cycleTime.tag || FALLBACK_CYCLE_TIME.valueField,
    displayDivisor: cycleTime.displayDivisor || FALLBACK_CYCLE_TIME.displayDivisor,
    queryStation: cycleTime.queryStation || FALLBACK_CYCLE_TIME.queryStation,
    purged: Object.prototype.hasOwnProperty.call(cycleTime, 'purged')
      ? cycleTime.purged
      : null,
    sampling: {
      mode: sampling.mode || FALLBACK_CYCLE_TIME.sampling.mode,
      skipRecords: sampling.skipRecords || FALLBACK_CYCLE_TIME.sampling.skipRecords,
    },
  };
};

const getShiftTimestamp = (currentDate, startTime) => {
  if (!currentDate || !startTime) {
    return null;
  }

  const [hr, min] = startTime.split(':');
  return moment(currentDate.toString(), 'YYYYMMDD')
    .hour(parseInt(hr, 10))
    .minute(parseInt(min, 10))
    .second(0)
    .millisecond(0)
    .valueOf();
};

const getYYYYMMDD = (date) => Number(moment(date).format('YYYYMMDD'));

const getYesterdayYYYYMMDD = (currentDate) => {
  if (!currentDate) {
    return null;
  }

  return getYYYYMMDD(moment(currentDate.toString(), 'YYYYMMDD').subtract(1, 'day'));
};

const getReportData = (reportData) => {
  if (!reportData) {
    return null;
  }
  return JSON.parse(reportData).reportData;
};

const getStoredSelectedMachine = () => {
  try {
    return localStorage.getItem(SELECTED_MACHINE_STORAGE_KEY) || '';
  } catch (error) {
    return '';
  }
};

const setStoredSelectedMachine = (machineName) => {
  try {
    if (machineName) {
      localStorage.setItem(SELECTED_MACHINE_STORAGE_KEY, machineName);
    } else {
      localStorage.removeItem(SELECTED_MACHINE_STORAGE_KEY);
    }
  } catch (error) {
    // Ignore storage failures and keep dashboard usable.
  }
};

const getFirstNonEmptyValue = (...values) => {
  const found = values.find((value) => (
    value !== undefined
    && value !== null
    && `${value}`.trim() !== ''
  ));

  return found === undefined ? '' : found;
};

const getAsmProducedQuantity = (data = {}, fallback = 0) => toNumberOrZero(getFirstDefinedValue(
  data.qty,
  data.produced,
  data.producedqty,
  data.actualquantity,
  data.planWiseActual,
  fallback,
));

const getAsmRejectedQuantity = (data = {}, fallback = 0) => toNumberOrZero(getFirstDefinedValue(
  data.rqty,
  data.rejected,
  data.rejectedqty,
  data.rejectionqty,
  fallback,
));

const getAsmEventType = (data = {}) => `${data.asmEventType || data.type || ''}`
  .trim()
  .toLowerCase();

const isShiftAsmEvent = (data = {}) => getAsmEventType(data) === 'shift';

const patchProductionStatus = (productionStatus = {}, patch = {}) => {
  const current = productionStatus || {};

  return {
    machinename: patch.machinename ?? current.machinename,
    machinestatus: patch.machinestatus ?? current.machinestatus,
    planid: patch.planid ?? current.planid,
    partname: patch.partname ?? current.partname,
    color: patch.color ?? current.color,
    planWiseActual: patch.planWiseActual ?? current.planWiseActual,
    actualquantity: patch.actualquantity ?? current.actualquantity,
    produced: patch.produced ?? current.produced,
    rejected: patch.rejected ?? current.rejected,
    rejectedqty: patch.rejectedqty ?? current.rejectedqty,
    plannedquantity: patch.plannedquantity ?? current.plannedquantity,
    performance: patch.performance ?? current.performance,
    quality: patch.quality ?? current.quality,
    stdproduction: patch.stdproduction ?? current.stdproduction,
    timeTarget: patch.timeTarget ?? current.timeTarget,
    netweight: patch.netweight ?? current.netweight,
    activecavity: patch.activecavity ?? current.activecavity,
    cavityTotal: patch.cavityTotal ?? current.cavityTotal,
    cavitystatus: patch.cavitystatus ?? current.cavitystatus,
    eta: patch.eta ?? current.eta,
    remainingDuration: patch.remainingDuration ?? current.remainingDuration,
    etaRead: patch.etaRead ?? current.etaRead,
    productionefficiency: patch.productionefficiency ?? current.productionefficiency,
    resinweight: patch.resinweight ?? current.resinweight,
    scrap: patch.scrap ?? current.scrap,
    workingTime: patch.workingTime ?? current.workingTime,
    source: patch.source ?? current.source,
    sourceMachine: patch.sourceMachine ?? current.sourceMachine,
    sourceShift: patch.sourceShift ?? current.sourceShift,
    sourceUpdatedAt: patch.sourceUpdatedAt ?? current.sourceUpdatedAt,
  };
};

const markAsmProductionStatus = (productionStatus, state) => patchProductionStatus(
  productionStatus,
  {
    source: 'asm',
    sourceMachine: productionStatus?.machinename || state.machineName,
    sourceShift: state.currentShift,
    sourceUpdatedAt: state.currentTime || Date.now(),
  },
);

const markPlanningProductionStatus = (productionStatus, state) => patchProductionStatus(
  productionStatus,
  {
    source: 'planning',
    sourceMachine: productionStatus?.machinename || state.machineName,
    sourceShift: state.currentShift,
    sourceUpdatedAt: state.currentTime || Date.now(),
  },
);

const logAsmProductionStatusUpdate = ({
  label,
  data,
  beforeStatus,
  mappedProduction,
  nextStatus,
}) => {
  console.log(`[ASM ${label}] productionstatus update`, {
    event: {
      elementName: data?.elementName,
      type: data?.type,
      asmEventType: data?.asmEventType,
      machinename: data?.machinename,
      planid: data?.planid,
      partname: data?.partname,
      qty: data?.qty,
      produced: data?.produced,
      producedqty: data?.producedqty,
      actualquantity: data?.actualquantity,
      planWiseActual: data?.planWiseActual,
      rqty: data?.rqty,
      rejected: data?.rejected,
      rejectedqty: data?.rejectedqty,
      plannedquantity: data?.plannedquantity,
      performance: data?.performance,
      quality: data?.quality,
    },
    before: beforeStatus,
    mappedProduction,
    after: nextStatus,
  });
};

const isAsmProductionStatusCurrent = (state, machineName = state.machineName) => (
  state.productionstatus?.source === 'asm'
  && state.productionstatus?.sourceShift === state.currentShift
  && isSameMachineName(
    state.productionstatus?.sourceMachine || state.productionstatus?.machinename,
    machineName,
    state.isLineDashboard,
  )
);

const isManagedProductionStatusCurrent = (state, machineName = state.machineName) => (
  ['asm', 'planning'].includes(state.productionstatus?.source)
  && state.productionstatus?.sourceShift === state.currentShift
  && isSameMachineName(
    state.productionstatus?.sourceMachine || state.productionstatus?.machinename,
    machineName,
    state.isLineDashboard,
  )
);

const getShiftTimeTarget = (data = {}, fallback = 0) => {
  const actualRunTime = toFiniteNumber(getFirstDefinedValue(
    data.actm_sum,
    data.runtime,
  ));
  const sctm = toFiniteNumber(getFirstDefinedValue(
    data.sctm,
    data.cycletimeinms,
  ));
  const cavity = toFiniteNumber(getFirstDefinedValue(
    data.cavity,
    data.cavityTotal,
  ));

  if (actualRunTime > 0 && sctm > 0 && cavity > 0) {
    return Math.floor((actualRunTime / sctm) * cavity);
  }

  return fallback;
};

const getPlanningShiftTimeTarget = (machine = {}, plan = {}, fallback = 0) => {
  const actualRunTime = toFiniteNumber(getFirstDefinedValue(
    machine.actm_sum,
    machine.runtime,
  ));
  const standardCycleTime = toFiniteNumber(plan.stdcycletime);
  const activeCavity = toFiniteNumber(getFirstDefinedValue(
    plan.activecavity,
    plan.cavity,
    plan.cavityTotal,
  ));

  if (actualRunTime > 0 && standardCycleTime > 0 && activeCavity > 0) {
    return Math.floor((actualRunTime / (standardCycleTime * 1000)) * activeCavity);
  }

  return fallback;
};

const mapShopfloorMachine = (machine, workingTime, options = {}) => {
  const production = getShopfloorProduction(machine);
  console.log('Machine >>>>>>>>>>>>>>>>>', machine);

  const actualQuantity = toNumberOrZero(getFirstDefinedValue(
    production.produced,
    production.actualquantity,
    0,
  ));
  const planWiseActual = toNumberOrZero(getFirstDefinedValue(
    production.planWiseActual,
    0,
  ));

  const rejected = toNumberOrZero(getFirstDefinedValue(
    production.rejected,
    production.rejectedqty,
    production.rqty,
    machine.rejectedqty,
    0,
  ));

  const plannedquantity = toNumberOrZero(getFirstDefinedValue(
    production.plannedquantity,
    machine.plannedquantity,
    0,
  ));

  const fallbackTimeTarget = toNumberOrZero(getFirstDefinedValue(
    production.timeTarget,
    production.stdproduction,
    machine.timeTarget,
    machine.stdproduction,
    0,
  ));
  const timeTarget = toNumberOrZero(getShiftTimeTarget({
    ...machine,
    ...production,
  }, fallbackTimeTarget));
  const eta = toNumberOrZero(getFirstDefinedValue(
    production.eta,
    machine.eta,
    0,
  ));
  const planid = getFirstNonEmptyValue(production.planid, machine.planid);
  const partname = getFirstNonEmptyValue(production.partname, machine.partname) || '-';
  const { activecavity: productionActiveCavity, remainingDuration } = production;
  const netWeight = getPlanningNetWeight(
    production,
    getFirstDefinedValue(machine.netweight, machine.netWeight, 0),
  );
  const resinweight = getTotalResinWeight(planWiseActual, netWeight);
  const activecavity = toNumberOrZero(productionActiveCavity);
  const cavityTotal = toNumberOrZero(getFirstDefinedValue(
    production.cavityTotal,
    production.cavity,
    machine.cavityTotal,
    machine.cavity,
    0,
  ));
  const cavitystatus = getCavityStatus(activecavity, cavityTotal);
  const etaRead = options.hasVerifiedCurrentPlan
    ? getEtaReadFromSources(remainingDuration, {
      planid,
      partname,
      stdcycletime: production.stdcycletime,
      cycletime: production.cycletime,
      cycletimeinms: production.cycletimeinms,
      plannedquantity,
      actualquantity: actualQuantity,
      planWiseActual,
      activecavity,
    })
    : '-';
  const resolvedWorkingTime = machine.workingTime ?? workingTime;
  const machineStats = computeMachineStats({
    ...machine,
    workingTime: resolvedWorkingTime,
    producedqty: actualQuantity,
    rejectedqty: rejected,
    anetwt_sum: getFirstDefinedValue(machine.anetwt_sum, netWeight, 0),
    netweight: netWeight,
  });

  const machineProduction = {
    machinename: machine.machinename,
    machinestatus: machine.machinestatus,
    planid,
    partname,
    color: production.color || '',
    produced: actualQuantity,
    rejected,
    rejectedqty: rejected,
    actualquantity: actualQuantity,
    planWiseActual,
    plannedquantity,
    stdproduction: timeTarget,
    timeTarget,
    netweight: netWeight,
    resinweight,
    activecavity,
    cavityTotal,
    cavitystatus,
    eta,
    remainingDuration,
    etaRead,
  };

  const efficiency = getEfficiencyValue(machineProduction, machineStats.performance);

  return {
    machine: {
      ...machine,
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      planid,
      partname,
      producedqty: actualQuantity,
      rejectedqty: rejected,
      plannedquantity,
      netweight: netWeight,
      activecavity,
      cavityTotal,
      availability: machineStats.availability,
      performance: machineStats.performance,
      quality: machineStats.quality,
      oee: machineStats.oee,
      weightperhour: machineStats.weightperhour,
      weightinkgs: machineStats.weightinkgs,
      acceptedweightinkgs: machineStats.acceptedweightinkgs,
      workingTime: resolvedWorkingTime,
    },
    summary: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      color: machine.color || production.color || '',
      colorcode: machine.colorcode || machine.colorCode || production.colorcode || production.colorCode || '',
      statusColor: machine.statusColor || machine.statuscolor || production.statusColor || production.statuscolor || '',
      utilisationPercent: Number(machineStats.availability.toFixed(2)),
      efficiency: Number(machineStats.performance.toFixed(2)),
      qualityPercent: Number(machineStats.quality.toFixed(2)),
      oee: Number(machineStats.oee.toFixed(2)),
    },
    production: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      planid,
      partname,
      color: production.color || '',
      planWiseActual,
      actualquantity: actualQuantity,
      rejectedqty: rejected,
      plannedquantity,
      performance: machineStats.performance,
      quality: machineStats.quality,
      stdproduction: timeTarget,
      netweight: netWeight,
      activecavity,
      cavityTotal,
      cavitystatus,
      eta,
      remainingDuration,
      etaRead,
      productionefficiency: Number(efficiency.toFixed(2)),
      resinweight,
      scrap: 0,
      workingTime: resolvedWorkingTime,
    },
    inProgressPlan: {
      planid,
      partname,
      plannedquantity: production.plannedquantity ?? 0,
      stdcycletime: production.stdcycletime ?? 0,
      cycletime: production.cycletime ?? production.cycletimeinms ?? 0,
      cycletimeinms: production.cycletimeinms ?? 0,
      actualstart: production.actualstart ?? machine.updatedAt,
    },
  };
};

const mergeInProgressPlanWithStdCycleTime = (plan, state) => ({
  ...plan,
  stdcycletime: getFirstPositiveNumber(
    plan?.stdcycletime,
    state.inProgressData?.stdcycletime,
    0,
  ),
});

const mergeProductionStatusWithPlan = (production, state) => {
  const plan = state.inProgressData || {};
  const currentStatus = state.productionstatus || {};
  const hasPlanActiveCavity = Object.prototype.hasOwnProperty.call(plan, 'activecavity');
  const hasPlanCavity = Object.prototype.hasOwnProperty.call(plan, 'cavity');
  const planNetWeight = getPlanningNetWeight(plan, production?.netweight);
  const hasCurrentRemainingDuration = Object.prototype.hasOwnProperty.call(
    currentStatus,
    'remainingDuration',
  );
  const hasCurrentEtaRead = Object.prototype.hasOwnProperty.call(currentStatus, 'etaRead');
  const hasSameMachine = isSameMachineName(
    production?.machinename,
    plan.machinename || state.machineName,
    state.isLineDashboard,
  );
  const hasSamePlan = plan.planid && production?.planid && hasSameMachine
    && production.planid === plan.planid;
  const hasSameStatusPlan = production?.planid && production.planid === currentStatus.planid;
  const hasVerifiedCurrentPlan = Boolean(hasSamePlan);
  const plannedquantity = hasVerifiedCurrentPlan
    ? getFirstPositiveNumber(
      production?.plannedquantity,
      plan.plannedquantity,
      hasSameStatusPlan ? currentStatus.plannedquantity : null,
      0,
    )
    : 0;
  const activecavity = hasPlanActiveCavity ? plan.activecavity : production?.activecavity;
  const cavityTotal = hasPlanCavity ? plan.cavity : production?.cavityTotal;
  const remainingDuration = hasCurrentRemainingDuration
    ? currentStatus.remainingDuration
    : production?.remainingDuration;
  let etaRead = '-';

  if (hasVerifiedCurrentPlan) {
    etaRead = hasCurrentEtaRead && currentStatus.etaRead !== '-'
      ? currentStatus.etaRead
      : getEtaReadFromSources(
        remainingDuration,
        {
          planid: production?.planid,
          partname: production?.partname,
          plannedquantity,
          actualquantity: production?.actualquantity,
          planWiseActual: production?.planWiseActual,
          stdcycletime: plan.stdcycletime,
          activecavity,
        },
        state,
      );
  }

  return patchProductionStatus(null, {
    machinename: production?.machinename,
    machinestatus: production?.machinestatus,
    planid: production?.planid,
    partname: production?.partname,
    color: production?.color,
    planWiseActual: production?.planWiseActual,
    actualquantity: production?.actualquantity,
    produced: production?.produced,
    rejected: production?.rejected,
    rejectedqty: production?.rejectedqty,
    plannedquantity,
    performance: production?.performance,
    quality: production?.quality,
    stdproduction: production?.stdproduction,
    timeTarget: production?.timeTarget,
    netweight: planNetWeight,
    activecavity,
    cavityTotal,
    cavitystatus: getCavityStatus(activecavity, cavityTotal),
    eta: production?.eta,
    remainingDuration,
    etaRead,
    productionefficiency: production?.productionefficiency,
    resinweight: getTotalResinWeight(
      production?.planWiseActual ?? 0,
      planNetWeight,
    ),
    scrap: currentStatus.scrap ?? production?.scrap ?? '-',
    workingTime: production?.workingTime,
  });
};

const getAsmTimeTarget = (data, currentProduction) => {
  const fallback = getFirstDefinedValue(
    currentProduction.timeTarget,
    currentProduction.stdproduction,
    0,
  );

  return isShiftAsmEvent(data)
    ? getShiftTimeTarget(data, fallback)
    : fallback;
};

const getUpdatedProductionFromAsm = (data, currentProduction, currentMachine, options = {}) => {
  const currentShiftActual = toNumberOrZero(getFirstDefinedValue(
    currentProduction.actualquantity,
    currentProduction.produced,
    0,
  ));
  const currentPlanActual = toNumberOrZero(getFirstDefinedValue(
    currentProduction.planWiseActual,
    currentShiftActual,
    0,
  ));
  const asmProducedQuantity = getAsmProducedQuantity(
    data,
    currentPlanActual,
  );
  const isPlanEvent = getAsmEventType(data) === 'plan';

  const actualquantity = isShiftAsmEvent(data)
    ? asmProducedQuantity
    : currentShiftActual;
  const planWiseActual = isPlanEvent
    ? asmProducedQuantity
    : currentPlanActual;

  const rejected = getAsmRejectedQuantity(
    data,
    getFirstDefinedValue(currentProduction.rejectedqty, currentProduction.rejected, 0),
  );
  const plannedquantity = toNumberOrZero(getFirstDefinedValue(
    data.plannedquantity,
    currentProduction.plannedquantity,
    0,
  ));
  const timeTarget = toNumberOrZero(getAsmTimeTarget(data, currentProduction));
  const {
    activecavity: dataActiveCavity,
  } = data;
  const eta = getFirstDefinedValue(data.eta, currentProduction.eta, 0);
  const remainingDuration = getFirstDefinedValue(
    data.remainingDuration,
    currentProduction.remainingDuration,
    null,
  );
  const netWeight = getPlanningNetWeight(data, getFirstDefinedValue(
    currentProduction.netweight,
    currentMachine.netweight,
    0,
  ));
  const resinweight = getTotalResinWeight(planWiseActual, netWeight);
  const activecavity = toNumberOrZero(getFirstDefinedValue(
    dataActiveCavity,
    currentProduction.activecavity,
    0,
  ));
  const cavityTotal = toNumberOrZero(getFirstDefinedValue(
    data.cavity,
    data.cavityTotal,
    currentProduction.cavity,
    currentProduction.cavityTotal,
    currentMachine.cavity,
    currentMachine.cavityTotal,
    0,
  ));
  const cavitystatus = getCavityStatus(activecavity, cavityTotal);
  const etaRead = options.hasVerifiedCurrentPlan
    ? getEtaReadFromSources(remainingDuration, {
      planid: getFirstDefinedValue(data.planid, currentProduction.planid, currentMachine.planid, ''),
      partname: getFirstDefinedValue(data.partname, currentProduction.partname, currentMachine.partname, '-'),
      stdcycletime: getFirstDefinedValue(
        data.sctm,
        data.cycletimeinms,
        data.cycletime,
        currentProduction.stdcycletime,
        0,
      ),
      plannedquantity,
      actualquantity,
      planWiseActual,
      activecavity,
    })
    : '-';

  return {
    machinename: getFirstDefinedValue(
      data.machinename,
      currentProduction.machinename,
      currentMachine.machinename,
      '',
    ),
    machinestatus: getFirstDefinedValue(
      data.machinestatus,
      currentProduction.machinestatus,
      currentMachine.machinestatus,
      '',
    ),
    planid: getFirstDefinedValue(data.planid, currentProduction.planid, currentMachine.planid, ''),
    partname: getFirstDefinedValue(data.partname, currentProduction.partname, currentMachine.partname, '-'),
    color: getFirstDefinedValue(data.color, currentProduction.color, ''),
    produced: actualquantity,
    actualquantity,
    planWiseActual,
    rejected,
    rejectedqty: rejected,
    rqty: rejected,
    plannedquantity,
    netweight: netWeight,
    resinweight,
    activecavity,
    cavityTotal,
    cavitystatus,
    remainingDuration,
    eta,
    etaRead,
    timeTarget,
    stdproduction: timeTarget,
    cycletime: getFirstDefinedValue(data.cycletime, data.sctm, currentProduction.cycletime, 0),
    cycletimeinms: getFirstDefinedValue(data.cycletimeinms, currentProduction.cycletimeinms, 0),
    stdcycletime: toNumberOrZero(getFirstDefinedValue(
      data.sctm,
      data.cycletimeinms,
      data.cycletime,
      0,
    )) / 1000,
  };
};

export default {
  namespaced: true,

  state: {
    machineData: null,
    machineName: null,
    config: null,
    label: null,
    error: null,
    loading: false,
    machineRefreshing: false,
    currentTime: null,
    currentShift: null,
    currentDate: null,
    shifts: [],
    currentScreen: 0,
    rowHeight: null,
    summaryData: null,
    dayStart: null,
    machinedata: [],
    energydata: [],
    downtimeparetodata: [],
    scrapparetodata: [],
    productionstatus: [],
    nextplandata: null,
    eventData: [],
    plannedEvent: [],
    todayDowntimeData: [],
    currentDataArray: [],
    inProgressData: null,
    machines: [],
    machineStatus: [],
    timeDifference: 0,
    isLineDashboard: false,
  },

  mutations: {
    SET_MACHINE_MASTER_DATA(state, payload) {
      state.machineData = payload;
    },
    SET_SELECTED_MACHINE(state, payload) {
      state.machineName = payload;
      setStoredSelectedMachine(payload);
      // Clear machine-specific timeline data immediately so the previous
      // machine's plan/event cards do not stay visible during a reload.
      state.machinedata = null;
      state.summaryData = null;
      state.productionstatus = null;
      state.nextplandata = null;
      state.inProgressData = null;
      state.plannedEvent = [];
      state.todayDowntimeData = [];
      state.currentDataArray = [];
    },
    SET_CONFIG: set('config'),
    SET_LABEL: set('label'),
    SET_ERROR: set('error'),
    SET_LOADING: set('loading'),
    SET_MACHINE_REFRESHING: set('machineRefreshing'),
    SET_CURRENT_TIME: set('currentTime'),
    SET_CURRENT_SHIFT: set('currentShift'),
    SET_CURRENT_DATE: set('currentDate'),
    SET_SHIFTS: set('shifts'),
    SET_CURRENT_SCREEN: set('currentScreen'),
    SET_ROW_HEIGHT: set('rowHeight'),
    SET_SUMMARY_DATA: set('summaryData'),
    SET_DAY_START: set('dayStart'),
    SET_MACHINE_DATA: set('machinedata'),
    SET_ENERGY_DATA: set('energydata'),
    SET_DOWNTIME_DATA: set('downtimeparetodata'),
    SET_SCRAP_DATA: set('scrapparetodata'),
    SET_PRODUCTIONSTATUS_DATA: set('productionstatus'),
    SET_NEXTPLAN_DATA: set('nextplandata'),
    SET_EVENT_DATA: set('eventData'),
    SET_CYCLETIME_DATA_ARRAY: set('currentDataArray'),
    SET_INPROGRESS_PLAN_DATA: set('inProgressData'),
    SET_MACHINES: set('machines'),
    SET_MACHINE_STATUS: set('machineStatus'),
    SET_TODAY_DOWNTIME_DATA: set('todayDowntimeData'),
    SET_MACHINE_IN_LIST(state, { index, payload }) {
      if (Array.isArray(state.machines) && index > -1) {
        state.machines.splice(index, 1, payload);
      }
    },
    SET_TIME_DIFFERENCE: set('timeDifference'),
    SET_PLANNED_EVENT: set('plannedEvent'),
    SET_DASHBOARD_TYPE: set('isLineDashboard'),
  },

  actions: {
    async HANDLE_ASM_EVENT({ dispatch, state }, data) {
      if (!data || !data.elementName) {
        return false;
      }
      const elementName = `${data.elementName}`.trim().toLowerCase();
      const eventType = getAsmEventType(data);
      const productionElementNames = ['cycletime', 'cycle time', 'production'];
      const productionEventTypes = ['shift', 'plan'];

      const sameShift = isSameShift(data, state);
      const sameDate = isSameDate(data, state);
      const sameMachine = isEventForSelectedMachine(data, state);

      if (!sameShift || !sameDate || !sameMachine) {
        return false;
      }

      if (productionElementNames.includes(elementName)) {
        if (!eventType || productionEventTypes.includes(eventType)) {
          return dispatch('HANDLE_ASM_PRODUCTION', data);
        }

        return false;
      }

      if (elementName === 'downtime') {
        return dispatch('HANDLE_ASM_DOWNTIME', data);
      }

      if (elementName === 'rejection') {
        return dispatch('HANDLE_ASM_REJECTION', data);
      }

      return false;
    },

    async HANDLE_ASM_PRODUCTION({ commit, dispatch, state }, data) {
      const isShiftEvent = isShiftAsmEvent(data);
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, state);
      const eventPartname = getFirstDefinedValue(
        data.partname,
        currentProduction.partname,
        currentMachine.partname,
        '',
      );
      const updatedProduction = getUpdatedProductionFromAsm(
        {
          ...data,
          partname: eventPartname,
        },
        currentProduction,
        currentMachine,
      );

      const eventWorkingTime = toFiniteNumber(data.workingTime);
      const workingTime = eventWorkingTime ?? await dispatch('GET_AVAILABLE_TIME');
      const runtime = getFirstDefinedValue(data.runtime, data.actm_sum, 0);
      const machinePayload = {
        ...currentMachine,
        machinename: data.machinename || currentMachine.machinename || state.machineName,
        machinestatus: 'UP',
        planid: updatedProduction.planid,
        runtime: toNumberOrZero(runtime),
        performance: toNumberOrZero(getFirstDefinedValue(
          data.performance,
          currentMachine.performance,
          state.summaryData?.efficiency,
          0,
        )),
        quality: toNumberOrZero(getFirstDefinedValue(
          data.quality,
          currentMachine.quality,
          state.summaryData?.qualityPercent,
          0,
        )),
        workingTime,
        anetwt_sum: getFirstDefinedValue(data.anetwt_sum, currentMachine.anetwt_sum, 0),
        updatedAt: data.updatedAtTimestamp || data.updatedAt || state.currentTime,
        production: [updatedProduction],
      };

      const mappedMachine = mapShopfloorMachine(machinePayload, workingTime);
      const nextProductionStatus = markAsmProductionStatus(
        mergeProductionStatusWithPlan(
          mappedMachine.production,
          state,
        ),
        state,
      );

      if (isShiftEvent) {
        commit('SET_MACHINE_DATA', mappedMachine.machine);
        commit('SET_SUMMARY_DATA', mappedMachine.summary);
      }
      logAsmProductionStatusUpdate({
        label: 'PRODUCTION',
        data,
        beforeStatus: state.productionstatus,
        mappedProduction: mappedMachine.production,
        nextStatus: nextProductionStatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', nextProductionStatus);
      await dispatch('GET_INPROGRESS_PLAN_DATA', mappedMachine.inProgressPlan);
      await dispatch('GET_CURRENT_DATE_SCRAP_TOTAL');
      if (isShiftEvent) {
        updateMachineInList(commit, state, mappedMachine.machine, data.machinename);
      }

      return true;
    },

    async HANDLE_ASM_DOWNTIME({ commit, state }, data) {
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, state);
      let machinestatus = currentMachine.machinestatus
        || state.summaryData?.machinestatus
        || 'UP';

      if (data.status === 'inProgress') {
        machinestatus = 'DOWN';
      } else if (data.status === 'complete') {
        machinestatus = 'UP';
      }

      const machinePayload = {
        ...currentMachine,
        machinename: data.machinename || currentMachine.machinename || state.machineName,
        machinestatus,
        updatedAt: data.updatedAtTimestamp || data.updatedAt || state.currentTime,
        actualdowntimestart: data.actualdowntimestart || currentMachine.actualdowntimestart,
        downsince: data.actualdowntimestart || currentMachine.downsince,
        downtimestart: data.downtimestart || currentMachine.downtimestart,
        downtimeend: data.downtimeend || currentMachine.downtimeend,
        downreason: data.reasonname || currentMachine.downreason || '',
        production: [currentProduction],
      };

      commit('SET_MACHINE_DATA', machinePayload);
      commit('SET_SUMMARY_DATA', {
        ...(state.summaryData || {}),
        machinename: machinePayload.machinename,
        machinestatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(state.productionstatus, {
        machinename: machinePayload.machinename,
        machinestatus,
      }));
      updateMachineInList(commit, state, machinePayload, data.machinename);

      return true;
    },

    async HANDLE_ASM_REJECTION({ commit, dispatch, state }, data) {
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, state);
      const updatedProduction = getUpdatedProductionFromAsm(
        data,
        currentProduction,
        currentMachine,
      );

      const eventWorkingTime = toFiniteNumber(data.workingTime);
      const workingTime = eventWorkingTime ?? await dispatch('GET_AVAILABLE_TIME');
      const machinePayload = {
        ...currentMachine,
        machinename: data.machinename || currentMachine.machinename || state.machineName,
        quality: toNumberOrZero(getFirstDefinedValue(
          data.quality,
          currentMachine.quality,
          state.summaryData?.qualityPercent,
          0,
        )),
        updatedAt: data.updatedAtTimestamp || data.updatedAt || state.currentTime,
        production: [updatedProduction],
      };

      const mappedMachine = mapShopfloorMachine(machinePayload, workingTime);
      const nextProductionStatus = markAsmProductionStatus(
        mergeProductionStatusWithPlan(
          mappedMachine.production,
          state,
        ),
        state,
      );

      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      logAsmProductionStatusUpdate({
        label: 'REJECTION',
        data,
        beforeStatus: state.productionstatus,
        mappedProduction: mappedMachine.production,
        nextStatus: nextProductionStatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', nextProductionStatus);
      await dispatch('GET_CURRENT_DATE_SCRAP_TOTAL');
      updateMachineInList(commit, state, mappedMachine.machine, data.machinename);

      return true;
    },

    async GET_MACHINE_MASTER_DATA({ commit, dispatch }) {
      const records = await getMachineMasterRecords(dispatch);

      if (records && records.length) {
        commit('SET_MACHINE_MASTER_DATA', records);
        return;
      }

      throw new Error('machine');
    },

    SET_DEFAULT_SELECTION({ commit, state }, machine) {
      const firstMachine = state.machineData && state.machineData.length
        ? state.machineData[0].machinename
        : null;
      const storedMachine = getStoredSelectedMachine();
      const selection = machine || storedMachine || firstMachine;

      if (!selection) {
        return;
      }

      if (state.isLineDashboard) {
        commit('SET_SELECTED_MACHINE', stripLineStationSuffix(selection));
        return;
      }

      commit('SET_SELECTED_MACHINE', selection);
    },

    async GET_DASHBOARD_DATA({
      dispatch, commit, state, getters,
    }) {
      commit('SET_LOADING', true);
      commit('SET_ERROR', null);

      try {
        if (!state.config) {
          await dispatch('GET_CONFIG');
        }

        await dispatch('GET_LABEL');

        await Promise.all([
          dispatch('GET_SHIFTS'),
          dispatch('GET_BUSINESS_TIME'),
        ]);

        if (!getters.shiftStartTimestamp) {
          throw new Error('shiftstart');
        }

        commit('SET_DAY_START', getters.businessDayStartTime || getters.shiftStartTime);

        await dispatch('GET_MACHINE_STATUS');
        await dispatch('GET_MACHINE_DATA');

        await Promise.all([
          dispatch('GET_CYCLETIME_DATA'),
          dispatch('GET_DOWNTIME_DATA'),
          dispatch('GET_SCRAP_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
          dispatch('GET_CURRENT_DATE_SCRAP_TOTAL'),
          dispatch('GET_TODAY_DOWNTIME_DATA'),
        ]);
        await dispatch('GET_PLANNED_EVENT_DATA');
      } catch (error) {
        commit('SET_ERROR', error.message || 'Failed to load dashboard data');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async REFRESH_SELECTED_MACHINE_DATA({ dispatch, commit }) {
      commit('SET_MACHINE_REFRESHING', true);
      try {
        await dispatch('GET_MACHINE_STATUS');
        await dispatch('GET_MACHINE_DATA');

        await Promise.all([
          dispatch('GET_CYCLETIME_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
          dispatch('GET_CURRENT_DATE_SCRAP_TOTAL'),
          dispatch('GET_TODAY_DOWNTIME_DATA'),
        ]);
        await dispatch('GET_PLANNED_EVENT_DATA');
      } finally {
        commit('SET_MACHINE_REFRESHING', false);
      }
    },

    async GET_CONFIG({ commit }) {
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
    },

    async GET_LABEL({ commit }) {
      commit('SET_LABEL', dashboardLabels.indoramaMachineDashboard);
    },

    async GET_SHIFTS({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'businesshours',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );

      if (records && records.length) {
        commit('SET_SHIFTS', records);
        return true;
      }

      return false;
    },

    async GET_SERVER_TIME({ commit }) {
      const { data } = await HourService.getCurrentTime();

      if (data && data.results) {
        commit('SET_CURRENT_TIME', data.results);
        return data.results;
      }

      return null;
    },

    async GET_BUSINESS_TIME({ commit, dispatch }) {
      const serverTime = await dispatch('GET_SERVER_TIME');

      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );

        if (data) {
          commit('SET_CURRENT_SHIFT', data.shiftName);
          commit('SET_CURRENT_DATE', `${data.date}`);
          commit('SET_TIME_DIFFERENCE', Date.now() - serverTime);
          dispatch('updateServerTime');
          return true;
        }
      }

      return false;
    },

    updateServerTime({ dispatch, commit, state }) {
      setTimeout(() => {
        commit('SET_CURRENT_TIME', Date.now() + state.timeDifference);
        dispatch('updateServerTime');
      }, 1000);
    },

    async GET_AVAILABLE_TIME({ state, getters }) {
      const now = state.currentTime;
      const { shiftStartTimestamp } = getters;

      const { data } = await HourService.getNonWorkingTime(shiftStartTimestamp, now);

      if (data) {
        return now - shiftStartTimestamp - data.results;
      }

      return now - shiftStartTimestamp;
    },

    async GET_PART_MATRIX_DATA({ dispatch }, plan = {}) {
      const partname = plan?.partname;

      if (!partname || partname === '-') {
        return null;
      }

      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'partmatrix',
          query: `?query=partname==%22${encodeURIComponent(partname)}%22&pagenumber=1&pagesize=100`,
        },
        { root: true },
      );

      const partMatrixRecords = Array.isArray(records) ? records : records?.results || [];
      return findMatchingPartMatrix(partMatrixRecords, plan);
    },

    async GET_MACHINE_DATA({
      commit, dispatch, state, rootState,
    }) {
      let activeSite = getActiveSiteId(rootState);

      if (!activeSite) {
        await dispatch('user/getMe', null, { root: true });
        activeSite = getActiveSiteId(rootState);
      }

      if (!activeSite) {
        throw new Error('activeSite');
      }

      const payload = {
        siteid: activeSite,
        dateVal: Number(state.currentDate || moment().format('YYYYMMDD')),
        shiftVal: state.currentShift,
      };

      const machines = await getShiftLiveShopfloorMachines(dispatch, payload);

      const machinesWithStatus = machines.map((machine) => applyNoPlanStatus(
        machine,
        state.machineStatus,
      ));

      commit('SET_MACHINES', machinesWithStatus);
      commit('SET_MACHINE_MASTER_DATA', machinesWithStatus);

      const selectedMachine = machines.find((machine) => (
        machine.machinename === state.machineName
        || stripLineStationSuffix(machine.machinename) === state.machineName
      )) || machines[0];

      console.log('Selected Machine------->', selectedMachine);

      const selectedMachineName = state.isLineDashboard
        ? stripLineStationSuffix(selectedMachine.machinename)
        : selectedMachine.machinename;

      if (selectedMachineName !== state.machineName) {
        commit('SET_SELECTED_MACHINE', selectedMachineName);
      }

      const selectedMachineWithStatus = applyNoPlanStatus(
        selectedMachine,
        state.machineStatus,
      );
      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachineWithStatus, workingTime);
      const planningState = {
        ...state,
        inProgressData: null,
      };
      const mergedProductionStatus = mergeProductionStatusWithPlan(
        mappedMachine.production,
        planningState,
      );
      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      if (!isManagedProductionStatusCurrent(state, mappedMachine.production.machinename)) {
        commit('SET_PRODUCTIONSTATUS_DATA', mergedProductionStatus);
      }

      await dispatch('GET_INPROGRESS_PLAN_DATA', mappedMachine.inProgressPlan);
      await dispatch('GET_NEXTPLAN_DATA', mappedMachine.machine);
      await dispatch('GET_PLANNED_EVENT_DATA');
    },

    async GET_PRODUCTIONSTATUS_DATA({
      commit, dispatch, state,
    }) {
      const selectedMachine = (state.machines || []).find((machine) => (
        machine.machinename === state.machineName
        || stripLineStationSuffix(machine.machinename) === state.machineName
      ));

      if (!selectedMachine) {
        return false;
      }

      const selectedMachineWithStatus = applyNoPlanStatus(
        selectedMachine,
        state.machineStatus,
      );
      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachineWithStatus, workingTime);
      console.log('mappmachine get production data------>', mappedMachine);
      commit('SET_SUMMARY_DATA', {
        ...(state.summaryData || {}),
        machinestatus: mappedMachine.production.machinestatus || state.summaryData?.machinestatus,
      });
      if (isManagedProductionStatusCurrent(state, mappedMachine.production.machinename)) {
        commit('SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(state.productionstatus, {
          machinename: mappedMachine.production.machinename,
          machinestatus: mappedMachine.production.machinestatus,
        }));
        return true;
      }

      commit('SET_PRODUCTIONSTATUS_DATA', mergeProductionStatusWithPlan(
        mappedMachine.production,
        state,
      ));

      return true;
    },

    async GET_NEXTPLAN_DATA(
      {
        commit,
        dispatch,
        state,
        getters,
      },
      machine,
    ) {
      const machineName = machine?.machinename;

      if (!machineName) {
        commit('SET_NEXTPLAN_DATA', null);
        const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');
        commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
          latestTerminalPlan,
          state,
          getters,
        ));
        return false;
      }

      const nextScheduledPlan = await dispatch(
        'GET_NEXT_SCHEDULED_PLAN',
        machineName,
      );

      if (nextScheduledPlan) {
        const normalizedNextPlan = normalizePlanData(nextScheduledPlan);
        const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');

        commit('SET_NEXTPLAN_DATA', normalizedNextPlan);
        commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
          latestTerminalPlan,
          {
            ...state,
            nextplandata: normalizedNextPlan,
          },
          getters,
        ));
        return true;
      }

      const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');
      commit('SET_NEXTPLAN_DATA', null);
      commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
        latestTerminalPlan,
        {
          ...state,
          nextplandata: null,
        },
        getters,
      ));
      return false;
    },

    async GET_NEXT_SCHEDULED_PLAN({ dispatch, state }, machineName) {
      return getNextScheduledPlan({
        dispatch,
        machineName,
        currentTime: state.currentTime,
      });
    },

    async GET_SCHEDULED_PLANS_FOR_TIMELINE({ dispatch, getters }, machineName) {
      const shiftStart = getters.businessDayStartTimestamp || getters.shiftStartTimestamp;

      console.log('[Planning Timeline] scheduled plan window skipped', {
        machineName,
        shiftStart,
        businessDayStartTimestamp: getters.businessDayStartTimestamp,
        shiftStartTimestamp: getters.shiftStartTimestamp,
      });

      console.log('[Planning Timeline] scheduled plan window payload', {
        machineName,
        shiftStart,
        shiftStartTime: moment(shiftStart).format('YYYY-MM-DD HH:mm:ss'),
        shiftEnd: shiftStart + 86400000,
        shiftEndTime: moment(shiftStart + 86400000).format('YYYY-MM-DD HH:mm:ss'),
      });

      return getScheduledPlansForWindow({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd: shiftStart + 86400000,
      });
    },

    async GET_INPROGRESS_PLAN_DATA(
      {
        commit,
        dispatch,
        state,
        getters,
      },
      inProgressPlan,
    ) {
      const { machineName } = state;
      const planid = inProgressPlan?.planid;

      if (!machineName || !planid) {
        const nextScheduledPlan = await dispatch('GET_NEXT_SCHEDULED_PLAN', machineName);
        const normalizedNextPlan = normalizePlanData(nextScheduledPlan);
        const noCurrentPlanState = {
          ...state,
          inProgressData: null,
          nextplandata: normalizedNextPlan,
        };

        commit('SET_INPROGRESS_PLAN_DATA', null);
        commit('SET_NEXTPLAN_DATA', normalizedNextPlan);
        commit('SET_PRODUCTIONSTATUS_DATA', markPlanningProductionStatus(
          patchProductionStatus(state.productionstatus, {
            etaRead: '-',
            plannedquantity: 0,
          }),
          state,
        ));
        const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');
        commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
          latestTerminalPlan,
          noCurrentPlanState,
          getters,
        ));
        return false;
      }

      const inProgressPlanRecords = await getInProgressPlan({
        dispatch,
        machineName,
        planid,
      });
      const planRecord = inProgressPlanRecords[0];

      if (!planRecord) {
        const nextScheduledPlan = await dispatch('GET_NEXT_SCHEDULED_PLAN', machineName);
        const normalizedNextPlan = normalizePlanData(nextScheduledPlan);
        const noCurrentPlanState = {
          ...state,
          inProgressData: null,
          nextplandata: normalizedNextPlan,
        };

        commit('SET_INPROGRESS_PLAN_DATA', null);
        commit('SET_NEXTPLAN_DATA', normalizedNextPlan);
        commit('SET_PRODUCTIONSTATUS_DATA', markPlanningProductionStatus(
          patchProductionStatus(state.productionstatus, {
            etaRead: '-',
            plannedquantity: 0,
          }),
          state,
        ));
        const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');
        commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
          latestTerminalPlan,
          noCurrentPlanState,
          getters,
        ));
        return false;
      }

      const standardCycleTime = Number(
        planRecord.stdcycletime
        ?? 0,
      );
      const netWeight = getPlanningNetWeight(planRecord, state.productionstatus?.netweight);
      const actualQuantity = toNumberOrZero(getFirstDefinedValue(
        state.productionstatus?.actualquantity,
        state.productionstatus?.planWiseActual,
        0,
      ));
      const planWiseActual = toNumberOrZero(getFirstDefinedValue(
        state.productionstatus?.planWiseActual,
        0,
      ));
      const isCurrentAsmStatus = isAsmProductionStatusCurrent(state);
      const planActiveCavity = toNumberOrZero(planRecord.activecavity);
      const planCavityTotal = toNumberOrZero(getFirstDefinedValue(
        planRecord.cavity,
        planRecord.cavityTotal,
        state.productionstatus?.cavity,
        state.productionstatus?.cavityTotal,
        0,
      ));
      const activeCavity = isCurrentAsmStatus
        ? toNumberOrZero(getFirstDefinedValue(
          state.productionstatus?.activecavity,
          planActiveCavity,
        ))
        : planActiveCavity;
      const cavityTotal = isCurrentAsmStatus
        ? toNumberOrZero(getFirstDefinedValue(
          state.productionstatus?.cavityTotal,
          state.productionstatus?.cavity,
          planCavityTotal,
        ))
        : planCavityTotal;
      const currentTimeTarget = toNumberOrZero(getFirstDefinedValue(
        state.productionstatus?.timeTarget,
        state.productionstatus?.stdproduction,
        0,
      ));
      const shiftTimeTarget = isCurrentAsmStatus
        ? currentTimeTarget
        : toNumberOrZero(getPlanningShiftTimeTarget(
          state.machinedata,
          {
            ...planRecord,
            activecavity: activeCavity,
            cavity: cavityTotal,
          },
          currentTimeTarget,
        ));

      const updatedInProgressPlan = mergeInProgressPlanWithStdCycleTime({
        ...inProgressPlan,
        ...planRecord,
        stdcycletime: standardCycleTime,
        netweight: netWeight,
        cavity: cavityTotal,
      }, state);
      const updatedProductionStatus = patchProductionStatus(state.productionstatus, {
        netweight: netWeight,
        resinweight: getTotalResinWeight(planWiseActual, netWeight),
        plannedquantity: Number(planRecord.plannedquantity ?? 0),
        activecavity: activeCavity,
        cavityTotal,
        cavitystatus: getCavityStatus(activeCavity, cavityTotal),
        stdproduction: shiftTimeTarget,
        timeTarget: shiftTimeTarget,
        etaRead: getEtaReadFromSources(
          state.productionstatus?.remainingDuration,
          {
            ...planRecord,
            actualquantity: actualQuantity,
            planWiseActual,
            stdcycletime: standardCycleTime,
            activecavity: activeCavity,
          },
          state,
        ),
      });

      commit('SET_INPROGRESS_PLAN_DATA', updatedInProgressPlan);
      commit('SET_PRODUCTIONSTATUS_DATA', markPlanningProductionStatus(
        updatedProductionStatus,
        state,
      ));
      const latestTerminalPlan = await dispatch('GET_LATEST_TERMINAL_PLAN');
      const nextScheduledPlan = await dispatch('GET_NEXT_SCHEDULED_PLAN', machineName);
      const normalizedNextPlan = normalizePlanData(nextScheduledPlan);
      commit('SET_NEXTPLAN_DATA', normalizedNextPlan);
      commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
        latestTerminalPlan,
        {
          ...state,
          inProgressData: updatedInProgressPlan,
          nextplandata: normalizedNextPlan,
          productionstatus: updatedProductionStatus,
        },
        getters,
      ));

      return true;
    },

    async GET_CYCLETIME_DATA({
      commit, dispatch, state, getters,
    }) {
      const cycleTimeConfig = getCycleTimeConfig(state.config);
      const stations = getProductionStations(state.config);
      const stationName = stations[cycleTimeConfig.queryStation];

      const cycleMachineName = state.isLineDashboard && stationName
        ? getStationMachineName(state.machineName, stationName, state.machineData)
        : state.machineName;

      if (!state.inProgressData) {
        commit('SET_CYCLETIME_DATA_ARRAY', []);
        return false;
      }

      const { planid } = state.inProgressData;
      const startdate = getters.shiftStartTimestamp;
      const date = Number(moment(startdate).format('YYYYMMDD'));
      const purgeQuery = typeof cycleTimeConfig.purged === 'boolean'
        ? `%26%26purge==${cycleTimeConfig.purged}`
        : '';
      const queryParam = `?query=machinename==%22${cycleMachineName}%22%26%26planid==%22${planid}%22${purgeQuery}%26%26date==${date}&sortquery=createdTimestamp==1`;

      const data = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'cycletime',
          queryParam,
          payload: { tags: [cycleTimeConfig.tag] },
        },
        { root: true },
      );

      const cycleTimeRecords = Array.isArray(data) ? data : data?.results || [];

      if (!cycleTimeRecords.length) {
        commit('SET_CYCLETIME_DATA_ARRAY', []);
        return false;
      }

      if (cycleTimeRecords[cycleTimeRecords.length - 1][cycleTimeConfig.valueField] === 0) {
        cycleTimeRecords.pop();
      }

      const displayDivisor = Number(cycleTimeConfig.displayDivisor) || 1000;
      const skipRecords = Number(cycleTimeConfig.sampling?.skipRecords) || 1;
      const sampledCycleTimeRecords = [];

      for (let index = 0; index < cycleTimeRecords.length; index += skipRecords) {
        const record = cycleTimeRecords[index];
        if (!record) {
          break;
        }
        const cycleTimeValue = record[cycleTimeConfig.valueField];
        const cycleTimeRounded = Math.round(
          (1000 * cycleTimeValue) / displayDivisor,
        ) / 1000;

        record.cycletime = cycleTimeRounded;
        sampledCycleTimeRecords.push(record);
      }

      commit('SET_CYCLETIME_DATA_ARRAY', sampledCycleTimeRecords);
      return true;
    },

    async GET_DOWNTIME_DATA({
      commit, dispatch, state, rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const currentDate = Number(state.currentDate || moment().format('YYYYMMDD'));
      const reportStart = getYYYYMMDD(moment(currentDate.toString(), 'YYYYMMDD').startOf('month'));
      const reportEnd = getYesterdayYYYYMMDD(currentDate);

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftwisemachinedowntime',
          payload: {
            start: reportStart,
            end: reportEnd,
            siteid: activeSite,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('downtime');
      }

      commit('SET_DOWNTIME_DATA', getReportData(reportData));
    },

    async GET_TODAY_DOWNTIME_DATA({ commit, dispatch, state }) {
      const today = Number(state.currentDate || moment().format('YYYYMMDD'));
      const machineName = state.machinedata?.machinename
        || state.machineName;

      if (!today || !machineName) {
        commit('SET_TODAY_DOWNTIME_DATA', []);
        return false;
      }

      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'downtime',
          query: `?query=date==${today}%26%26machinename=="${machineName}"&sortquery=downtimestart==1`,
        },
        { root: true },
      );
      commit('SET_TODAY_DOWNTIME_DATA', records || []);
      return true;
    },

    async GET_PLANNED_EVENT_DATA({
      commit,
      dispatch,
      state,
      getters,
    }) {
      console.log('[Planning Timeline] GET_PLANNED_EVENT_DATA called', {
        stateMachineName: state.machineName,
        machineDataName: state.machinedata?.machinename,
        businessDayStartTimestamp: getters.businessDayStartTimestamp,
        shiftStartTimestamp: getters.shiftStartTimestamp,
      });

      const terminalPlans = await dispatch('GET_TERMINAL_PLANS');
      const machineName = state.machinedata?.machinename
        || state.machineName;
      let scheduledPlans = [];

      if (machineName) {
        scheduledPlans = (await dispatch('GET_SCHEDULED_PLANS_FOR_TIMELINE', machineName))
          .map((plan) => normalizePlanData(plan))
          .filter(hasPlanTimelineStart);

        if (!scheduledPlans.length && hasPlanTimelineStart(state.nextplandata)) {
          scheduledPlans = [state.nextplandata];
        }

        commit('SET_NEXTPLAN_DATA', scheduledPlans[0] || null);
      }

      commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
        terminalPlans,
        {
          ...state,
          nextplandata: scheduledPlans,
        },
        getters,
      ));
      return true;
    },

    async GET_TERMINAL_PLANS({
      dispatch,
      state,
      getters,
    }) {
      const today = Number(state.currentDate || moment().format('YYYYMMDD'));
      const machineName = state.machinedata?.machinename
        || state.machineName;

      if (!today || !machineName) {
        return [];
      }

      const shiftStart = getters.businessDayStartTimestamp || getters.shiftStartTimestamp;
      if (!shiftStart) {
        return [];
      }
      const shiftEnd = shiftStart + 86400000;

      return getTerminalPlans({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd,
      });
    },

    async GET_LATEST_TERMINAL_PLAN({
      dispatch,
      state,
      getters,
    }) {
      const today = Number(state.currentDate || moment().format('YYYYMMDD'));
      const machineName = state.machinedata?.machinename
        || state.machineName;

      if (!today || !machineName) {
        return null;
      }
      const shiftStart = getters.businessDayStartTimestamp || getters.shiftStartTimestamp;
      if (!shiftStart) {
        return null;
      }
      const shiftEnd = shiftStart + 86400000;

      return getLatestTerminalPlan({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd,
      });
    },

    async GET_SCRAP_DATA({
      commit, dispatch, state, rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const currentDate = Number(state.currentDate || moment().format('YYYYMMDD'));
      const reportStart = getYYYYMMDD(moment(currentDate.toString(), 'YYYYMMDD').startOf('month'));
      const reportEnd = getYesterdayYYYYMMDD(currentDate);

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'dailyrejectionbyreason',
          payload: {
            start: reportStart,
            end: reportEnd,
            siteid: activeSite,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('scrap');
      }

      commit('SET_SCRAP_DATA', getReportData(reportData));
    },
    async GET_CURRENT_DATE_SCRAP_TOTAL({
      commit, dispatch, state, rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const currentDate = Number(state.currentDate || moment().format('YYYYMMDD'));
      const machineName = state.productionstatus?.machinename
        || state.machinedata?.machinename
        || state.machineName;
      const partname = state.productionstatus?.partname || state.inProgressData?.partname;

      if (!activeSite || !currentDate || !machineName || !partname || partname === '-') {
        commit('SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(state.productionstatus, {
          scrap: '-',
        }));
        return false;
      }

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'dailyrejectionbyreason',
          payload: {
            start: currentDate,
            end: currentDate,
            siteid: activeSite,
          },
        },
        { root: true },
      );

      if (!reportData) {
        commit('SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(state.productionstatus, {
          scrap: '-',
        }));
        return false;
      }

      const scrapRecords = getReportData(reportData);
      const scrapTotal = getCurrentDateScrapTotal(
        scrapRecords,
        currentDate,
        machineName,
        partname,
      );

      commit('SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(state.productionstatus, {
        scrap: scrapTotal,
      }));
      return true;
    },
    async GET_MACHINE_STATUS({ commit, dispatch }) {
      const records = await getMachineStatusRecords(dispatch);

      if (records && records.length) {
        commit('SET_MACHINE_STATUS', records);
        return records;
      }

      commit('SET_MACHINE_STATUS', []);
      return [];
    },

  },

  getters: {
    activeShiftConfig: ({ shifts, currentShift }) => (
      shifts.find((shift) => (
        shift.shift === currentShift
        || shift.shiftname === currentShift
        || shift.shiftdescription === currentShift
      )) || null
    ),

    businessDayStartTime: ({ shifts }) => shifts?.[0]?.starttime || null,

    shiftStartTime: (_, { activeShiftConfig }) => activeShiftConfig?.starttime || null,

    shiftStartTimestamp: ({ currentDate }, { shiftStartTime }) => (
      getShiftTimestamp(currentDate, shiftStartTime)
    ),

    businessDayStartTimestamp: ({ currentDate }, { businessDayStartTime }) => (
      getShiftTimestamp(currentDate, businessDayStartTime)
    ),

    monthStartTimestamp: (_, { shiftStartTimestamp, shiftStartTime }) => {
      if (!shiftStartTimestamp || !shiftStartTime) {
        return null;
      }

      const startOfMonth = `${moment(shiftStartTimestamp)
        .startOf('month')
        .format('DD-MM-YYYY')}:${shiftStartTime}`;

      return moment(startOfMonth, 'DD-MM-YYYY:HH:mm:ss').valueOf();
    },

    title: ({ config }) => getDashboard(config).title || null,
    polling: ({ config }) => getDashboard(config).pollinginMs || null,
    slideShow: ({ config }) => getDashboard(config).slideShowinMs || null,
    noOfScreens: ({ config }) => (getDashboard(config).layoutGrid || []).length || 1,
    layouts: ({ config }) => getDashboard(config).layoutGrid || [],
    toolbarPosition: ({ config }) => ((getDashboard(config).toolbar || {}).position) || null,
    toolbarItems: ({ config }) => ((getDashboard(config).toolbar || {}).widgets) || [],
  },
};
