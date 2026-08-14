import moment from 'moment';
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import dashboardConfig from './config/dashboard-config.json';
import dashboardLabels from './locales/en.json';
import cycleTimeShiftStore from './store/cycle-time-shift-store';
import paretoMtdStore from './store/pareto-mtd-store';
import productionStatusStore from './store/production-status-store';
import todayEventStore from './store/today-event-store';
import {
  getInProgressPlan,
  getPlanningPlansForWindow,
} from './service/planning.service';
import {
  getMachineMasterRecords,
  getMachineStatusRecords,
  getShiftLiveShopfloorMachines,
} from './service/machine.service';
import {
  getFirstPositiveNumber,
  toFiniteNumber,
  toNumberOrZero,
} from './utils/number.util';
import {
  applyNoPlanStatus,
  getActiveSiteId,
  getCurrentMachine,
  getCurrentProduction,
  getMachineLineName,
  getSelectedDashboardMachines,
  getShopfloorProduction,
  isSameMachineName,
  updateMachineInList,
} from './utils/machine.util';
import {
  computeMachineStats,
  getCavityStatus,
  getCurrentDateScrapTotal,
  getEfficiencyValue,
  getEtaReadFromSources,
  getPlanningNetWeight,
  getTotalResinWeight,
} from './utils/production.util';

const SELECTED_MACHINE_STORAGE_KEY = 'singleMachineDashboard.selectedMachine';

const getDashboard = (config) => (config && config.dashboard ? config.dashboard : {});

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

const getLineSelectionName = (machines = [], selection) => {
  const selectedName = `${selection || ''}`.trim();
  const selectedMachine = machines.find((machine) => (
    machine.linename === selectedName
    || machine.machinename === selectedName
  ));

  return getMachineLineName(selectedMachine) || selectedName;
};

const getAsmProducedQuantity = (data = {}) => toNumberOrZero(data.qty);

const getAsmRejectedQuantity = (data = {}) => toNumberOrZero(data.rqty);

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

const getProductionStatus = (state = {}) => (
  state.productionStatus?.productionstatus
  ?? state.productionstatus
  ?? null
);

const withProductionStatus = (state = {}) => ({
  ...state,
  productionstatus: getProductionStatus(state),
});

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

const isAsmProductionStatusCurrent = (state, machineName = state.machineName) => (
  getProductionStatus(state)?.source === 'asm'
  && getProductionStatus(state)?.sourceShift === state.currentShift
  && isSameMachineName(
    getProductionStatus(state)?.sourceMachine || getProductionStatus(state)?.machinename,
    machineName,
    state.isLineDashboard,
  )
);

const isManagedProductionStatusCurrent = (state, machineName = state.machineName) => (
  ['asm', 'planning'].includes(getProductionStatus(state)?.source)
  && getProductionStatus(state)?.sourceShift === state.currentShift
  && isSameMachineName(
    getProductionStatus(state)?.sourceMachine || getProductionStatus(state)?.machinename,
    machineName,
    state.isLineDashboard,
  )
);

const getShiftTimeTarget = (data = {}, fallback = 0) => {
  const targetQty = toFiniteNumber(data.targetQty);

  return targetQty ?? fallback;
};

const getPlanningShiftTimeTarget = (machine = {}, plan = {}, fallback = 0) => {
  const machineData = machine || {};
  const planData = plan || {};
  const actualRunTime = toFiniteNumber(machineData.runtime);
  const standardCycleTime = toFiniteNumber(planData.stdcycletime);
  const activeCavity = toFiniteNumber(planData.activecavity);

  if (actualRunTime > 0 && standardCycleTime > 0 && activeCavity > 0) {
    return Math.floor((actualRunTime / (standardCycleTime * 1000)) * activeCavity);
  }

  return fallback;
};

const mapShopfloorMachine = (machine, workingTime, options = {}) => {
  console.log('first time call..');
  const production = getShopfloorProduction(machine);
  const displayMachineName = getMachineLineName(machine);

  const actualQuantity = production.produced || 0;
  const planWiseActual = production.planWiseActual ?? (production.produced || 0);

  const rejected = production.rejected || 0;

  const plannedquantity = production.plannedquantity || 0;
  const timeTarget = production.timeTarget || 0;
  const eta = 0;
  const { planid, partname, remainingDuration } = production;
  const netWeight = 0;
  const resinweight = getTotalResinWeight(planWiseActual, netWeight);
  const activecavity = 0;
  const cavityTotal = 0;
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
    anetwt_sum: 0,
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
      machinename: displayMachineName,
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
      machinename: machine.machinename,
      partname,
      plannedquantity: production.plannedquantity ?? 0,
      stdcycletime: production.stdcycletime ?? 0,
      cycletime: production.cycletime ?? production.cycletimeinms ?? 0,
      cycletimeinms: production.cycletimeinms ?? 0,
      actualstart: production.actualstart ?? machine.updatedAt,
    },
  };
};

const mergeAsmSummaryByFlags = (
  currentSummary = {},
  nextSummary = {},
  data = {},
  isLineDashboard,
) => {
  if (!isLineDashboard) {
    return nextSummary;
  }

  const summary = {
    ...currentSummary,
    machinename: nextSummary.machinename,
  };

  if (data.isdowntime === true) {
    summary.machinestatus = nextSummary.machinestatus;
    summary.color = nextSummary.color;
    summary.colorcode = nextSummary.colorcode;
    summary.statusColor = nextSummary.statusColor;
    summary.utilisationPercent = nextSummary.utilisationPercent;
  }

  if (data.isproduction === true) {
    summary.efficiency = nextSummary.efficiency;
  }

  if (data.isrejection === true) {
    summary.qualityPercent = nextSummary.qualityPercent;
  }

  summary.oee = Number(((
    toNumberOrZero(summary.utilisationPercent)
  * toNumberOrZero(summary.efficiency)
  * toNumberOrZero(summary.qualityPercent)
  ) / 10000).toFixed(2));
  console.log('summary.oee', summary.oee);
  return summary;
};

const hasAsmStationFlags = (data = {}) => (
  data.isdowntime !== undefined
  || data.isproduction !== undefined
  || data.isrejection !== undefined
);

const shouldApplyAsmStation = (data, flag, isLineDashboard) => (
  !isLineDashboard || !hasAsmStationFlags(data) || data[flag] === true
);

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
  const currentStatus = getProductionStatus(state) || {};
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
        withProductionStatus(state),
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

const getAsmTimeTarget = (data, currentProduction, isShiftEvent) => {
  const fallback = currentProduction.stdproduction ?? currentProduction.timeTarget ?? 0;

  return isShiftEvent
    ? getShiftTimeTarget(data, fallback)
    : fallback;
};

const getUpdatedProductionFromAsm = (data, currentProduction, currentMachine, options = {}) => {
  const eventType = data.type;
  const currentMachineProduction = getShopfloorProduction(currentMachine);
  const currentShiftActual = toNumberOrZero(currentMachineProduction.produced);
  const currentPlanActual = toNumberOrZero(currentProduction.planWiseActual);
  const asmProducedQuantity = getAsmProducedQuantity(data);
  const isMatchingPlan = data.planid
    && (!currentProduction.planid || data.planid === currentProduction.planid);

  const actualquantity = eventType === 'shift'
    ? asmProducedQuantity
    : currentShiftActual;
  const planWiseActual = eventType === 'plan' || isMatchingPlan
    ? asmProducedQuantity
    : currentPlanActual;

  const rejected = getAsmRejectedQuantity(data);
  const plannedquantity = toNumberOrZero(data.plannedquantity);
  const timeTarget = toNumberOrZero(getAsmTimeTarget(
    data,
    currentProduction,
    eventType === 'shift',
  ));
  const eta = currentProduction.eta ?? 0;
  const remainingDuration = data.remainingDuration ?? currentProduction.remainingDuration ?? null;
  const netWeight = toNumberOrZero(data.snetwt);
  const resinweight = getTotalResinWeight(planWiseActual, netWeight);
  const activecavity = toNumberOrZero(data.activecavity);
  const cavityTotal = toNumberOrZero(data.cavity);
  const cavitystatus = getCavityStatus(activecavity, cavityTotal);
  const etaRead = options.hasVerifiedCurrentPlan
    ? getEtaReadFromSources(remainingDuration, {
      planid: data.planid,
      partname: data.partname,
      stdcycletime: data.sctm / 1000,
      plannedquantity,
      actualquantity,
      planWiseActual,
      activecavity,
    })
    : '-';

  return {
    machinename: data.machinename,
    machinestatus: currentProduction.machinestatus || currentMachine.machinestatus || '',
    planid: data.planid,
    partname: data.partname,
    color: data.color,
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
    cycletime: data.sctm,
    cycletimeinms: data.sctm,
    stdcycletime: toNumberOrZero(data.sctm) / 1000,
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
    nextplandata: null,
    eventData: [],
    inProgressData: null,
    machines: [],
    machineStatus: [],
    downtimeDepartments: [],
    downtimeReasons: [],
    timeDifference: 0,
    isLineDashboard: false,
  },

  mutations: {
    SET_MACHINE_MASTER_DATA(state, payload) {
      state.machineData = payload;
    },
    SET_SELECTED_MACHINE(state, payload) {
      const selection = state.isLineDashboard
        ? getLineSelectionName(state.machineData, payload)
        : payload;
      state.machineName = selection;
      setStoredSelectedMachine(selection);
      // Clear machine-specific timeline data immediately so the previous
      // machine's plan/event cards do not stay visible during a reload.
      state.machinedata = null;
      state.summaryData = null;
      state.nextplandata = null;
      state.inProgressData = null;
      if (state.todayEvent) {
        state.todayEvent.todayDowntimeData = [];
        state.todayEvent.plannedEvent = [];
      }
      if (state.productionStatus) {
        state.productionStatus.productionstatus = null;
      }
      if (state.cycleTimeShift) {
        state.cycleTimeShift.currentDataArray = [];
      }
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
    SET_NEXTPLAN_DATA: set('nextplandata'),
    SET_EVENT_DATA: set('eventData'),
    SET_INPROGRESS_PLAN_DATA: set('inProgressData'),
    SET_MACHINES: set('machines'),
    SET_MACHINE_STATUS: set('machineStatus'),
    SET_DOWNTIME_DEPARTMENTS: set('downtimeDepartments'),
    SET_DOWNTIME_REASONS: set('downtimeReasons'),
    SET_MACHINE_IN_LIST(state, { index, payload }) {
      if (Array.isArray(state.machines) && index > -1) {
        state.machines.splice(index, 1, payload);
      }
    },
    SET_TIME_DIFFERENCE: set('timeDifference'),
    SET_DASHBOARD_TYPE: set('isLineDashboard'),
  },

  actions: {
    async HANDLE_ASM_EVENT({ dispatch, state }, data) {
      if (!data || !data.elementName) {
        return false;
      }
      const elementName = `${data.elementName}`.trim().toLowerCase();
      const eventType = data.type;
      const productionElementNames = ['cycletime', 'cycle time', 'production'];
      const productionEventTypes = ['shift', 'plan'];

      if (
        (data.shift || data.shiftName)
        && state.currentShift !== data.shift
        && state.currentShift !== data.shiftName
      ) {
        if (elementName === 'cycletime') {
          console.log('ASM_SHIFT_FILTER_DEBUG', {
            reason: 'shift',
            currentShift: state.currentShift,
            eventShift: data.shift,
            eventShiftName: data.shiftName,
            type: eventType,
            machinename: data.machinename,
            qty: data.qty,
          });
        }
        return false;
      }

      if (data.type !== 'plan' && data.date && state.currentDate !== data.date) {
        if (elementName === 'cycletime') {
          console.log('ASM_SHIFT_FILTER_DEBUG', {
            reason: 'date',
            currentDate: state.currentDate,
            eventDate: data.date,
            type: eventType,
            machinename: data.machinename,
            qty: data.qty,
          });
        }
        return false;
      }

      if (
        !data.machinename
        || (
          !isSameMachineName(data.machinename, state.machineName)
          && (
            !state.isLineDashboard
            || !isSameMachineName(data.linename, state.machineName)
          )
        )
      ) {
        if (elementName === 'cycletime') {
          console.log('ASM_SHIFT_FILTER_DEBUG', {
            reason: 'machine',
            selectedMachine: state.machineName,
            eventMachine: data.machinename,
            eventLine: data.linename,
            type: eventType,
            qty: data.qty,
          });
        }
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
      const eventType = data.type;
      const isAssemblyLine = state.isLineDashboard
        && state.config?.dashboard?.machineType === 'assembly';
      const shouldUpdateStatus = shouldApplyAsmStation(data, 'isdowntime', isAssemblyLine);
      const shouldUpdateProduction = shouldApplyAsmStation(
        data,
        'isproduction',
        isAssemblyLine,
      );
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, withProductionStatus(state));
      const updatedProduction = getUpdatedProductionFromAsm(
        {
          ...data,
          partname: data.partname,
        },
        currentProduction,
        currentMachine,
      );

      const eventWorkingTime = toFiniteNumber(data.workingTime);
      const workingTime = eventWorkingTime ?? await dispatch('GET_AVAILABLE_TIME');
      const machinename = data.machinename || currentMachine.machinename || state.machineName;
      const machineStatus = (state.machineStatus || []).find((status) => (
        status.machinename === machinename
      ));
      const machinePayload = {
        ...currentMachine,
        machinename,
        machinestatus: machineStatus?.status === 'noPlan' ? 'NOPLAN' : 'UP',
        planid: updatedProduction.planid,
        runtime: toNumberOrZero(data.runtime),
        performance: toNumberOrZero(data.performance),
        quality: toNumberOrZero(data.quality),
        workingTime,
        anetwt_sum: data.anetwt_sum,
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
      const productionEfficiency = mappedMachine.summary.efficiency;
      if (eventType === 'shift') {
        if (shouldUpdateStatus) {
          commit('SET_MACHINE_DATA', mappedMachine.machine);
        }
        commit('SET_SUMMARY_DATA', mergeAsmSummaryByFlags(
          state.summaryData,
          {
            ...mappedMachine.summary,
            efficiency: productionEfficiency,
          },
          data,
          isAssemblyLine,
        ));
      }

      if (shouldUpdateProduction) {
        console.log('ASM_PRODUCTION_STATUS_DEBUG', {
          type: eventType,
          machinename: data.machinename,
          qty: data.qty,
          actualquantity: nextProductionStatus.actualquantity,
          planWiseActual: nextProductionStatus.planWiseActual,
          targetQty: data.targetQty,
          stdproduction: nextProductionStatus.stdproduction,
          timeTarget: nextProductionStatus.timeTarget,
        });
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', nextProductionStatus);
        console.log('INPROGRESS_DISPATCH_DEBUG', {
          planid: mappedMachine.inProgressPlan?.planid,
          machinename: mappedMachine.inProgressPlan?.machinename,
        });
        await dispatch('GET_INPROGRESS_PLAN_DATA', mappedMachine.inProgressPlan);
        console.log('INPROGRESS_DISPATCH_DONE_DEBUG');
        await dispatch('cycleTimeShift/GET_CYCLETIME_DATA');
        await dispatch('GET_CURRENT_DATE_SCRAP_TOTAL');
      }
      if (eventType === 'shift') {
        updateMachineInList(commit, state, mappedMachine.machine, data.machinename);
      }
      if (shouldUpdateProduction) {
        await dispatch('todayEvent/GET_PLANNED_EVENT_DATA');
      }

      return true;
    },

    async HANDLE_ASM_DOWNTIME({ commit, dispatch, state }, data) {
      const isAssemblyLine = state.isLineDashboard
        && state.config?.dashboard?.machineType === 'assembly';
      const shouldUpdateStatus = shouldApplyAsmStation(data, 'isdowntime', isAssemblyLine);
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, withProductionStatus(state));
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

      if (shouldUpdateStatus) {
        commit('SET_MACHINE_DATA', machinePayload);
        commit('SET_SUMMARY_DATA', {
          ...(state.summaryData || {}),
          machinename: getMachineLineName(machinePayload),
          machinestatus,
        });
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(getProductionStatus(state), {
          machinename: machinePayload.machinename,
          machinestatus,
        }));
      }
      updateMachineInList(commit, state, machinePayload, data.machinename);
      if (shouldUpdateStatus) {
        await dispatch('todayEvent/GET_TODAY_DOWNTIME_DATA');
      }

      return true;
    },

    async HANDLE_ASM_REJECTION({ commit, dispatch, state }, data) {
      const isAssemblyLine = state.isLineDashboard
        && state.config?.dashboard?.machineType === 'assembly';
      const shouldUpdateRejection = shouldApplyAsmStation(
        data,
        'isrejection',
        isAssemblyLine,
      );
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, withProductionStatus(state));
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
        quality: toNumberOrZero(data.quality),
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

      if (shouldUpdateRejection) {
        if (!state.isLineDashboard) {
          commit('SET_MACHINE_DATA', mappedMachine.machine);
        }
        commit('SET_SUMMARY_DATA', mergeAsmSummaryByFlags(
          state.summaryData,
          mappedMachine.summary,
          data,
          isAssemblyLine,
        ));
      }

      if (!state.isLineDashboard) {
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', nextProductionStatus);
      }
      if (shouldUpdateRejection) {
        await dispatch('GET_CURRENT_DATE_SCRAP_TOTAL');
      }
      updateMachineInList(commit, state, mappedMachine.machine, data.machinename);

      return true;
    },

    async GET_MACHINE_MASTER_DATA({ commit, dispatch, state }) {
      const records = await getMachineMasterRecords(dispatch, state.config);

      if (records && records.length) {
        commit('SET_MACHINE_MASTER_DATA', records);
        if (records.some((machine) => machine.linename)) {
          commit('SET_DASHBOARD_TYPE', true);
        }
        return;
      }

      throw new Error('machine');
    },

    SET_DEFAULT_SELECTION({ commit, state }, machine) {
      const firstMachine = state.machineData && state.machineData.length
        ? state.machineData[0]
        : null;
      const firstMachineName = state.isLineDashboard
        ? firstMachine?.linename || firstMachine?.machinename
        : firstMachine?.machinename;
      const storedMachine = getStoredSelectedMachine();
      const selection = machine || storedMachine || firstMachineName;

      if (!selection) {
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
          dispatch('GET_DOWNTIME_DEPARTMENTS'),
        ]);

        if (!getters.shiftStartTimestamp) {
          throw new Error('shiftstart');
        }

        commit('SET_DAY_START', getters.businessDayStartTime || getters.shiftStartTime);

        await dispatch('GET_MACHINE_STATUS');
        await dispatch('GET_MACHINE_DATA');

        await Promise.all([
          dispatch('cycleTimeShift/GET_CYCLETIME_DATA'),
          dispatch('paretoMtd/GET_DOWNTIME_PARETO_DATA'),
          dispatch('paretoMtd/GET_SCRAP_PARETO_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
          dispatch('GET_CURRENT_DATE_SCRAP_TOTAL'),
          dispatch('todayEvent/GET_TODAY_DOWNTIME_DATA'),
        ]);
        await dispatch('todayEvent/GET_PLANNED_EVENT_DATA');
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
          dispatch('GET_DOWNTIME_DEPARTMENTS'),
          dispatch('cycleTimeShift/GET_CYCLETIME_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
          dispatch('GET_CURRENT_DATE_SCRAP_TOTAL'),
          dispatch('todayEvent/GET_TODAY_DOWNTIME_DATA'),
        ]);
        await dispatch('todayEvent/GET_PLANNED_EVENT_DATA');
      } finally {
        commit('SET_MACHINE_REFRESHING', false);
      }
    },

    async GET_CONFIG({ commit }) {
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
    },

    async GET_LABEL({ commit }) {
      commit('SET_LABEL', dashboardLabels.singleMachineDashboard);
    },

    async GET_DOWNTIME_DEPARTMENTS({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'downtimereasons',
          query: '?sortquery=department==1',
        },
        { root: true },
      );
      const departments = (records || []).reduce((list, item) => {
        const rawDepartment = `${item?.department || ''}`.trim();
        const department = rawDepartment.toLowerCase() === 'no plan'
          ? 'No Plan'
          : rawDepartment;

        if (
          department
          && department !== '-'
          && !list.some((name) => name.toLowerCase() === department.toLowerCase())
        ) {
          list.push(department);
        }

        return list;
      }, []);

      commit('SET_DOWNTIME_REASONS', records || []);
      commit('SET_DOWNTIME_DEPARTMENTS', departments);
      return true;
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
          commit('SET_CURRENT_DATE', +data.date);
          commit('SET_TIME_DIFFERENCE', Date.now() - serverTime);
          dispatch('updateServerTime');
          return true;
        }
      }

      return false;
    },

    async CHECK_SHIFT_CHANGE_AND_RELOAD({
      state,
      commit,
      dispatch,
    }) {
      const serverTime = await dispatch('GET_SERVER_TIME');

      if (!serverTime) {
        return false;
      }

      const data = await dispatch(
        'calendar/getBusinessTime',
        serverTime,
        { root: true },
      );

      if (!data) {
        return false;
      }

      const nextShift = data.shiftName;
      const nextDate = +data.date;
      const shiftChanged = nextShift !== state.currentShift
        || nextDate !== state.currentDate;

      commit('SET_TIME_DIFFERENCE', Date.now() - serverTime);

      if (!shiftChanged) {
        return false;
      }

      commit('SET_CURRENT_SHIFT', nextShift);
      commit('SET_CURRENT_DATE', nextDate);
      await dispatch('GET_DASHBOARD_DATA');
      return true;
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

      const machines = await getShiftLiveShopfloorMachines(
        dispatch,
        payload,
        state.config,
      );

      const machinesWithStatus = machines.map((machine) => applyNoPlanStatus(
        machine,
        state.machineStatus,
      ));

      commit('SET_MACHINES', machinesWithStatus);
      commit('SET_MACHINE_MASTER_DATA', machinesWithStatus);

      const {
        statusMachine,
        productionMachine,
        rejectionMachine,
      } = getSelectedDashboardMachines(machinesWithStatus, state);
      const selectedMachine = state.isLineDashboard ? statusMachine : productionMachine;

      const selectedMachineName = state.isLineDashboard
        ? getMachineLineName(selectedMachine)
        : selectedMachine.machinename;

      if (selectedMachineName !== state.machineName) {
        commit('SET_SELECTED_MACHINE', selectedMachineName);
      }

      const selectedMachineWithStatus = applyNoPlanStatus(
        selectedMachine,
        state.machineStatus,
      );
      const productionMachineWithStatus = applyNoPlanStatus(
        productionMachine,
        state.machineStatus,
      );
      const rejectionMachineWithStatus = applyNoPlanStatus(
        rejectionMachine || productionMachine,
        state.machineStatus,
      );
      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachineWithStatus, workingTime);
      const mappedProductionMachine = mapShopfloorMachine(
        productionMachineWithStatus,
        workingTime,
      );
      const mappedRejectionMachine = mapShopfloorMachine(
        rejectionMachineWithStatus,
        workingTime,
      );
      const planningState = {
        ...state,
        inProgressData: null,
      };
      const mergedProductionStatus = mergeProductionStatusWithPlan(
        mappedProductionMachine.production,
        planningState,
      );
      const productionEfficiency = mappedProductionMachine.summary.efficiency;
      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', {
        ...mappedMachine.summary,
        utilisationPercent: mappedMachine.summary.utilisationPercent,
        efficiency: productionEfficiency,
        qualityPercent: mappedRejectionMachine.summary.qualityPercent,
        oee: Number((
          (
            mappedMachine.summary.utilisationPercent
            * productionEfficiency
            * mappedRejectionMachine.summary.qualityPercent
          ) / 10000
        ).toFixed(2)),
      });
      if (!isManagedProductionStatusCurrent(
        state,
        mappedProductionMachine.production.machinename,
      )) {
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', mergedProductionStatus);
      }

      await dispatch('GET_INPROGRESS_PLAN_DATA', mappedProductionMachine.inProgressPlan);
    },

    async GET_PRODUCTIONSTATUS_DATA({
      commit, dispatch, state,
    }) {
      const { statusMachine, productionMachine } = getSelectedDashboardMachines(
        state.machines,
        state,
      );
      const selectedMachine = productionMachine;

      if (!selectedMachine) {
        return false;
      }

      const selectedMachineWithStatus = applyNoPlanStatus(
        selectedMachine,
        state.machineStatus,
      );
      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachineWithStatus, workingTime);
      commit('SET_SUMMARY_DATA', {
        ...(state.summaryData || {}),
        machinestatus: statusMachine?.machinestatus || state.summaryData?.machinestatus,
      });
      if (isManagedProductionStatusCurrent(state, mappedMachine.production.machinename)) {
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(getProductionStatus(state), {
          machinename: mappedMachine.production.machinename,
          machinestatus: mappedMachine.production.machinestatus,
        }));
        return true;
      }

      commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', mergeProductionStatusWithPlan(
        mappedMachine.production,
        state,
      ));

      return true;
    },

    async GET_INPROGRESS_PLAN_DATA(
      {
        commit,
        dispatch,
        rootGetters,
        rootState,
        state,
      },
      inProgressPlan,
    ) {
      const machineName = inProgressPlan?.machinename || state.machineName;
      let planid = inProgressPlan?.planid;
      let planRecord = null;
      console.log('INPROGRESS_ENTRY_DEBUG', {
        machineName,
        planid,
        sourcePlan: inProgressPlan?.planid,
      });

      if (!planid && machineName) {
        const shiftStart = rootGetters['singleMachineDashboard/businessDayStartTimestamp']
          || rootGetters['singleMachineDashboard/shiftStartTimestamp'];
        const shiftEnd = shiftStart ? shiftStart + 86400000 : null;
        const planningWindow = await getPlanningPlansForWindow({
          dispatch,
          machineName,
          shiftStart,
          shiftEnd,
        });
        planRecord = planningWindow.scheduledPlans.find((plan) => (
          `${plan?.status || ''}`.trim().toLowerCase() === 'inprogress'
        )) || null;
        planid = planRecord?.planid;
      }

      if (!machineName || !planid) {
        console.log('INPROGRESS_TARGET_DEBUG', {
          reason: 'missing-plan',
          machineName,
          planid,
        });
        commit('SET_INPROGRESS_PLAN_DATA', null);
        commit('SET_NEXTPLAN_DATA', null);
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', markPlanningProductionStatus(
          patchProductionStatus(getProductionStatus(state), {
            etaRead: '-',
            plannedquantity: 0,
          }),
          state,
        ));
        return false;
      }

      if (!planRecord) {
        const inProgressPlanRecords = await getInProgressPlan({
          dispatch,
          machineName,
          lineName: state.machineName,
          planid,
          isLineDashboard: state.isLineDashboard,
          config: state.config,
        });
        [planRecord] = inProgressPlanRecords;
      }
      if (!planRecord) {
        console.log('INPROGRESS_TARGET_DEBUG', {
          reason: 'no-plan-record',
          machineName,
          planid,
        });
        commit('SET_INPROGRESS_PLAN_DATA', null);
        commit('SET_NEXTPLAN_DATA', null);
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', markPlanningProductionStatus(
          patchProductionStatus(getProductionStatus(state), {
            etaRead: '-',
            plannedquantity: 0,
          }),
          state,
        ));
        return false;
      }
      const activeSite = getActiveSiteId(rootState);
      let planSummary = null;

      if (activeSite) {
        const planSummaryData = await dispatch(
          'report/executeReport',
          {
            reportName: 'plansummary',
            payload: {
              siteid: activeSite,
              planFilter: `{${planRecord.planid}}`,
            },
          },
          { root: true },
        );

        console.log('planSummaryData:', planSummaryData);
        console.log('planSummaryData type:', typeof planSummaryData);

        let planSummaryRecords = [];
        planSummaryRecords = JSON.parse(planSummaryData);
        console.log('planSummaryRecords type:', typeof planSummaryRecords);

        console.log('planSummaryRecords:', planSummaryRecords);

        if (planSummaryRecords.length > 0) {
          planSummary = planSummaryRecords.find((record) => (
            record.partname === planRecord.partname
          )) || planSummaryRecords[0];
        }
      }
      const standardCycleTime = Number(
        planRecord.stdcycletime
        ?? 0,
      );
      const currentProductionStatus = getProductionStatus(state);
      const netWeight = getPlanningNetWeight(planRecord, currentProductionStatus?.netweight);
      const actualQuantity = currentProductionStatus?.actualquantity || 0;
      const planWiseActual = planSummary?.actualquantity || 0;
      const isCurrentAsmStatus = isAsmProductionStatusCurrent(state);
      const planActiveCavity = planRecord?.activecavity || 0;
      const planCavityTotal = planRecord?.cavity || 0;
      const activeCavity = planActiveCavity;
      const cavityTotal = planCavityTotal;
      const currentTimeTarget = currentProductionStatus?.stdproduction
        || currentProductionStatus?.timeTarget
        || 0;
      const calculatedShiftTimeTarget = toNumberOrZero(getPlanningShiftTimeTarget(
        state.machinedata,
        {
          ...planRecord,
          activecavity: activeCavity,
          cavity: cavityTotal,
        },
        0,
      ));
      const shiftTimeTarget = isCurrentAsmStatus && currentTimeTarget > 0
        ? currentTimeTarget
        : calculatedShiftTimeTarget;
      const targetPatch = shiftTimeTarget > 0
        ? {
          stdproduction: shiftTimeTarget,
          timeTarget: shiftTimeTarget,
        }
        : {};
      console.log('INPROGRESS_TARGET_DEBUG', {
        source: currentProductionStatus?.source,
        currentTimeTarget,
        calculatedShiftTimeTarget,
        shiftTimeTarget,
        targetPatch,
      });

      const updatedInProgressPlan = mergeInProgressPlanWithStdCycleTime({
        ...inProgressPlan,
        ...planRecord,
        stdcycletime: standardCycleTime,
        netweight: netWeight,
        cavity: cavityTotal,
      }, state);
      const updatedProductionStatus = patchProductionStatus(currentProductionStatus, {
        netweight: netWeight,
        resinweight: getTotalResinWeight(planWiseActual, netWeight),
        planWiseActual,
        plannedquantity: Number(planRecord.plannedquantity ?? 0),
        activecavity: activeCavity,
        cavityTotal,
        cavitystatus: getCavityStatus(activeCavity, cavityTotal),
        ...targetPatch,
        etaRead: getEtaReadFromSources(
          currentProductionStatus?.remainingDuration,
          {
            ...planRecord,
            actualquantity: actualQuantity,
            planWiseActual,
            stdcycletime: standardCycleTime,
            activecavity: activeCavity,
          },
          withProductionStatus(state),
        ),
      });

      commit('SET_INPROGRESS_PLAN_DATA', updatedInProgressPlan);
      commit(
        'productionStatus/SET_PRODUCTIONSTATUS_DATA',
        currentProductionStatus?.source === 'asm'
          ? markAsmProductionStatus(updatedProductionStatus, state)
          : markPlanningProductionStatus(updatedProductionStatus, state),
      );

      return true;
    },

    async GET_CURRENT_DATE_SCRAP_TOTAL({
      commit, dispatch, state, rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const currentDate = Number(state.currentDate || moment().format('YYYYMMDD'));
      const currentProductionStatus = getProductionStatus(state);
      const { rejectionMachine } = getSelectedDashboardMachines(state.machines, state);
      const machineName = rejectionMachine?.machinename
        || currentProductionStatus?.machinename
        || state.machinedata?.machinename
        || state.machineName;
      const partname = currentProductionStatus?.partname || state.inProgressData?.partname;

      if (!activeSite || !currentDate || !machineName || !partname || partname === '-') {
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(getProductionStatus(state), {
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
        commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(getProductionStatus(state), {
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

      commit('productionStatus/SET_PRODUCTIONSTATUS_DATA', patchProductionStatus(getProductionStatus(state), {
        scrap: scrapTotal,
      }));
      return true;
    },
    async GET_MACHINE_STATUS({ commit, dispatch, state }) {
      const records = await getMachineStatusRecords(dispatch, state.config);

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

  modules: {
    cycleTimeShift: cycleTimeShiftStore,
    paretoMtd: paretoMtdStore,
    productionStatus: productionStatusStore,
    todayEvent: todayEventStore,
  },
};
