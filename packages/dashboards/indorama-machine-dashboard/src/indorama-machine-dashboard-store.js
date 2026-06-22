import moment from 'moment';
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import dashboardConfig from './config/dashboard-config.json';
import dashboardLabels from './config/dashboard-labels.json';

const LINE_STATION_SUFFIX_REGEX = /[-_](in|mid|out|final)$/i;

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

const stripLineStationSuffix = (name) => (name || '').replace(LINE_STATION_SUFFIX_REGEX, '');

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

const getStationMachineName = (lineName, stationName, machineData) => {
  const fallbackMachineName = `${stripLineStationSuffix(lineName)}-${stationName}`;
  const stationMachine = (machineData || []).find((machine) => (
    machine.machinename
    && machine.machinename.toLowerCase() === fallbackMachineName.toLowerCase()
  ));

  return stationMachine ? stationMachine.machinename : fallbackMachineName;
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

  console.log('Report Data:', reportData);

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

const getShopfloorProduction = (machine) => (
  machine && machine.production && machine.production.length ? machine.production[0] : {}
);

const toFiniteNumber = (value) => {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : null;
};

const getFirstDefinedValue = (...values) => {
  const found = values.find((value) => value !== undefined && value !== null);
  return found === undefined ? 0 : found;
};

const toNumberOrZero = (value) => {
  const parsedValue = toFiniteNumber(value);

  return parsedValue === null ? 0 : parsedValue;
};

const getFirstPositiveNumber = (...values) => {
  const found = values
    .map((value) => toFiniteNumber(value))
    .find((value) => value !== null && value > 0);

  return found === undefined ? 0 : found;
};

const normalizePlanData = (plan) => {
  if (!plan) {
    return null;
  }

  const plannedquantity = toNumberOrZero(getFirstDefinedValue(
    plan.plannedquantity,
    plan.targetquantity,
    plan.targetQuantityInPlan,
    plan.quantity,
    0,
  ));

  return {
    ...plan,
    partname: plan.partname || '-',
    plannedquantity,
    targetquantity: plannedquantity,
    targetQuantityInPlan: plannedquantity,
  };
};

const formatEtaRead = (etaInSeconds) => (
  etaInSeconds > 0
    ? moment(etaInSeconds * 1000).format('Do MMM hh:mm A')
    : '-'
);

const buildPlannedEvent = (state = {}, getters = {}) => {
  const currentPlan = state.inProgressData;
  const nextPlan = state.nextplandata;
  const now = state.currentTime || Date.now();
  const shiftStart = getters.shiftStartTimestamp || now;
  const shiftEnd = shiftStart + 86400000;
  const currentStart = toFiniteNumber(getFirstDefinedValue(
    currentPlan?.actualstart,
    currentPlan?.planstarttime,
    currentPlan?.starttimestamp,
    shiftStart,
  )) || shiftStart;
  const nextStart = toFiniteNumber(getFirstDefinedValue(
    nextPlan?.actualstart,
    nextPlan?.planstarttime,
    nextPlan?.starttimestamp,
    null,
  ));
  const plans = [];
  const getDisplayPartname = (plan) => plan?.partname || '';

  if (currentPlan) {
    const currentPartname = getDisplayPartname(currentPlan);
    const currentEnd = nextStart && nextStart > currentStart
      ? nextStart
      : Math.max(currentStart, now);
    const currentIsEmpty = currentPartname === '-';

    if (!currentIsEmpty || !nextPlan) {
      plans.push({
        partname: currentIsEmpty ? '' : currentPartname,
        pStart: currentStart,
        pEnd: currentEnd,
        duration: Math.max(0, currentEnd - currentStart),
        color: currentIsEmpty ? '' : '#038F33',
        empty: currentIsEmpty,
      });
    }
  }

  if (nextPlan) {
    const nextPartname = nextPlan?.partname || '';
    let nextBarStart = plans.length ? plans[plans.length - 1].pEnd : Math.max(currentStart, now);

    if (nextStart && nextStart > currentStart) {
      nextBarStart = nextStart;
    }

    plans.push({
      partname: nextPartname === '-' ? '' : nextPartname,
      pStart: nextBarStart,
      pEnd: shiftEnd,
      duration: Math.max(0, shiftEnd - nextBarStart),
      color: nextPartname === '-' ? '' : '#ffc107',
      empty: nextPartname === '-',
    });
  }

  return plans;
};

const pickLatestPlanningPlan = (plans = []) => {
  const normalizedPlans = (plans || [])
    .map((plan) => normalizePlanData(plan))
    .filter(Boolean);

  if (!normalizedPlans.length) {
    return null;
  }

  return normalizedPlans.reduce((latest, plan) => {
    const latestTime = toFiniteNumber(getFirstDefinedValue(
      latest?.actualend,
      latest?.actualstart,
      latest?.planendtime,
      latest?.planstarttime,
      0,
    )) || 0;
    const planTime = toFiniteNumber(getFirstDefinedValue(
      plan?.actualend,
      plan?.actualstart,
      plan?.planendtime,
      plan?.planstarttime,
      0,
    )) || 0;

    return planTime >= latestTime ? plan : latest;
  }, normalizedPlans[0]);
};

const getPlanningEtaTimestamp = (plan, state = {}) => {
  const plannedQty = toNumberOrZero(getFirstDefinedValue(
    plan?.plannedquantity,
    plan?.targetquantity,
    plan?.targetQuantityInPlan,
    0,
  ));
  const actualQty = toNumberOrZero(getFirstDefinedValue(
    plan?.actualquantity,
    plan?.planWiseActual,
    state.productionstatus?.actualquantity,
    state.productionstatus?.planWiseActual,
    0,
  ));
  const stdCycleTime = toNumberOrZero(getFirstDefinedValue(
    plan?.stdcycletime,
    plan?.stdCycletime,
    plan?.stdCycleTime,
    state.productionstatus?.stdcycletime,
    state.productionstatus?.stdCycletime,
    0,
  ));
  const activeCavity = toNumberOrZero(getFirstDefinedValue(
    plan?.activecavity,
    state.productionstatus?.activecavity,
    1,
  )) || 1;
  const remainingQty = Math.max(plannedQty - actualQty, 0);
  const etaSeconds = (remainingQty * stdCycleTime) / activeCavity;

  return etaSeconds > 0 ? etaSeconds : 0;
};

const buildPlanningEventTimeline = (completedPlan = null, state = {}, getters = {}) => {
  const now = state.currentTime || Date.now();
  const shiftStart = getters.shiftStartTimestamp || now;
  const shiftEnd = shiftStart + 86400000;
  const currentPlan = state.inProgressData;
  const nextPlan = state.nextplandata;
  console.log('current plan:', currentPlan.actualstart);
  const currentStart = toFiniteNumber(getFirstDefinedValue(
    currentPlan?.actualstart,
    shiftStart,
  )) || shiftStart;
  const currentEtaSeconds = getPlanningEtaTimestamp(currentPlan, state);
  const currentEnd = currentEtaSeconds > 0
    ? now + (currentEtaSeconds * 1000)
    : toFiniteNumber(getFirstDefinedValue(
      state.productionstatus?.eta,
      currentPlan?.actualend,
      nextPlan?.actualstart,
      now,
    )) || now;
  const bars = [];

  if (completedPlan) {
    const completedPartname = completedPlan?.partname || '';
    const completedStart = toFiniteNumber(getFirstDefinedValue(
      completedPlan.actualstart,
      shiftStart,
    )) || shiftStart;
    const completedEnd = toFiniteNumber(getFirstDefinedValue(
      completedPlan.actualend,
      completedStart,
    )) || completedStart;
    const clippedStart = Math.max(shiftStart, completedStart);
    const clippedEnd = Math.min(shiftEnd, completedEnd);

    if (clippedEnd > clippedStart) {
      bars.push({
        partname: completedPartname === '-' ? '' : completedPartname,
        pStart: clippedStart,
        keystart: new Date(clippedStart),
        pEnd: clippedEnd,
        duration: clippedEnd - clippedStart,
        color: completedPartname === '-' ? '' : '#007bff',
        empty: completedPartname === '-',
      });
      console.log('Completed plan bar:', bars[bars.length - 1].keystart);
    }
  }

  if (currentPlan) {
    const currentPartname = currentPlan?.partname || '';
    const clippedCurrentStart = Math.max(shiftStart, currentStart);
    console.log('Current plan start:', new Date(shiftStart), 'Current plan end:', new Date(currentStart));
    const clippedCurrentEnd = Math.min(shiftEnd, currentEnd);
    const currentIsEmpty = currentPartname === '-';

    if (clippedCurrentEnd > clippedCurrentStart && (!currentIsEmpty || !nextPlan)) {
      bars.push({
        partname: currentIsEmpty ? '' : currentPartname,
        pStart: clippedCurrentStart,
        keystart: new Date(clippedCurrentStart),
        pEnd: clippedCurrentEnd,
        duration: clippedCurrentEnd - clippedCurrentStart,
        color: currentIsEmpty ? '' : '#038F33',
        empty: currentIsEmpty,
      });
      console.log('Current plan bar:', bars[bars.length - 1].keystart);
    }
  }

  if (nextPlan) {
    const nextPartname = nextPlan?.partname || '';
    const nextStart = toFiniteNumber(getFirstDefinedValue(
      nextPlan.actualstart,
      nextPlan.planstarttime,
      nextPlan.starttimestamp,
      currentEnd,
    )) || currentEnd;
    const clippedNextStart = Math.max(shiftStart, nextStart);
    const clippedNextEnd = shiftEnd;

    if (clippedNextEnd > clippedNextStart) {
      bars.push({
        partname: nextPartname === '-' ? '' : nextPartname,
        pStart: clippedNextStart,
        keystart: new Date(clippedNextStart),
        pEnd: clippedNextEnd,
        duration: clippedNextEnd - clippedNextStart,
        color: nextPartname === '-' ? '' : '#ffc107',
        empty: nextPartname === '-',
      });
      console.log('Next plan bar:', bars[bars.length - 1].keystart);
    }
  }

  return bars;
};

const getEfficiencyValue = (production = {}, fallback = 0) => {
  const actualQuantity = toFiniteNumber(
    production.planWiseActual ?? production.actualquantity ?? production.produced,
  );

  const targetQuantity = toFiniteNumber(
    production.targetquantity
      ?? production.targetQuantityInPlan
      ?? production.plannedquantity,
  );

  if (actualQuantity !== null && targetQuantity && targetQuantity > 0) {
    return (actualQuantity / targetQuantity) * 100;
  }

  const explicitEfficiency = toFiniteNumber(
    production.productionefficiency ?? production.efficiency,
  );

  if (explicitEfficiency !== null) {
    return explicitEfficiency;
  }

  return fallback;
};

const getActiveSiteId = (rootState = {}) => {
  const userState = rootState.user || {};
  const authUser = rootState.auth?.user || {};

  if (!userState && !authUser) {
    return null;
  }

  if (userState.activeSite) {
    return userState.activeSite;
  }

  if (userState.activeSiteId) {
    return userState.activeSiteId;
  }

  if (userState.me) {
    if (userState.me.activeSiteId) {
      return userState.me.activeSiteId;
    }

    const defaultSite = (userState.me.site || []).find((site) => site.defaultFlag);

    if (defaultSite) {
      return defaultSite.id;
    }

    if (userState.me.site && userState.me.site.length) {
      return userState.me.site[0].id;
    }
  }

  if (authUser.site_id) {
    return authUser.site_id;
  }

  try {
    const swxUser = JSON.parse(localStorage.getItem('user') || '{}');
    return swxUser?.site_id || swxUser?.site?.id || swxUser?.customer?.site_id || null;
  } catch (error) {
    return null;
  }
};

const mapShopfloorMachine = (machine, workingTime) => {
  const production = getShopfloorProduction(machine);
  console.log('Mapping machine data:', { machine, production, workingTime });

  const runtime = toNumberOrZero(machine.runtime);
  const explicitAvailability = toFiniteNumber(machine.availability);
  let availability = 0;

  if (explicitAvailability !== null) {
    availability = explicitAvailability;
  } else if (workingTime > 0) {
    availability = Math.min((runtime / workingTime) * 100, 100);
  }

  const performance = toNumberOrZero(getFirstDefinedValue(
    machine.performance,
    production.performance,
    0,
  ));
  const quality = toNumberOrZero(getFirstDefinedValue(
    machine.quality,
    production.quality,
    0,
  ));
  const explicitOee = toFiniteNumber(machine.oee);
  const oee = explicitOee !== null
    ? explicitOee
    : ((availability * performance * quality) / 10000) || 0;

  const produced = toNumberOrZero(getFirstDefinedValue(
    production.produced,
    production.actualquantity,
    production.planWiseActual,
    machine.producedqty,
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
    production.targetquantity,
    production.targetQuantityInPlan,
    machine.plannedquantity,
    machine.targetquantity,
    0,
  ));

  const timeTarget = toNumberOrZero(getFirstDefinedValue(
    production.timeTarget,
    production.stdproduction,
    production.targetQuantityInPlan,
    production.targetquantity,
    machine.stdproduction,
    0,
  ));
  const eta = toNumberOrZero(getFirstDefinedValue(
    production.eta,
    machine.eta,
    0,
  ));

  const machineProduction = {
    ...production,
    produced,
    rejected,
    rejectedqty: rejected,
    actualquantity: produced,
    planWiseActual: produced,
    plannedquantity,
    targetQuantityInPlan: plannedquantity,
    targetquantity: plannedquantity,
    stdproduction: timeTarget,
    timeTarget,
    eta,
    etaRead: formatEtaRead(eta),
  };

  const efficiency = getEfficiencyValue(machineProduction, performance);

  return {
    machine: {
      ...machine,
      ...production,
      producedqty: produced,
      rejectedqty: rejected,
      plannedquantity,
      availability,
      performance,
      quality,
      oee,
    },
    summary: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      color: machine.color || production.color || '',
      colorcode: machine.colorcode || machine.colorCode || production.colorcode || production.colorCode || '',
      statusColor: machine.statusColor || machine.statuscolor || production.statusColor || production.statuscolor || '',
      utilisationPercent: Number(availability.toFixed(2)),
      efficiency: Number(performance.toFixed(2)),
      qualityPercent: Number(quality.toFixed(2)),
      oee: Number(oee.toFixed(2)),
    },
    production: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      planid: production.planid || '',
      partname: production.partname || '-',
      color: production.color || '',
      planWiseActual: produced,
      actualquantity: produced,
      rejectedqty: rejected,
      targetQuantityInPlan: plannedquantity,
      targetquantity: plannedquantity,
      stdproduction: timeTarget,
      eta,
      etaRead: formatEtaRead(eta),
      productionefficiency: Number(efficiency.toFixed(2)),
      resinweight: '-',
      scrap: '-',
    },
    inProgressPlan: {
      planid: production.planid || '',
      partname: production.partname || '-',
      cycletime: production.cycletime || production.cycletimeinms || 0,
      cycletimeinms: production.cycletimeinms || 0,
      actualstart: production.actualstart || machine.updatedAt,
    },
  };
};

const getObjectOrEmpty = (value) => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);

const normalizeMachineName = (machineName, isLineDashboard = false) => {
  const value = `${machineName || ''}`.trim();

  return isLineDashboard ? stripLineStationSuffix(value) : value;
};

const normalizeAsmValue = (value) => `${value ?? ''}`.trim().toLowerCase().replace(/[\s_-]/g, '');

const isSameMachineName = (left, right, isLineDashboard) => (
  normalizeMachineName(left, isLineDashboard).toLowerCase()
  === normalizeMachineName(right, isLineDashboard).toLowerCase()
);

const isSameShift = (eventData, state) => {
  const currentShift = normalizeAsmValue(state.currentShift);
  const eventShift = normalizeAsmValue(eventData.shift);
  const eventShiftName = normalizeAsmValue(eventData.shiftName);

  if (!eventShift && !eventShiftName) {
    return true;
  }

  return !!currentShift && (currentShift === eventShift || currentShift === eventShiftName);
};

const isSameDate = (eventData, state) => {
  if (eventData.type === 'plan') {
    return true;
  }

  const currentDate = normalizeAsmValue(state.currentDate);
  const eventDate = normalizeAsmValue(eventData.date);

  if (!eventDate) {
    return true;
  }

  return !!currentDate && !!eventDate && Number(currentDate) === Number(eventDate);
};

const findMachineIndex = (machines, machinename, isLineDashboard) => {
  const exactIndex = (machines || []).findIndex((machine) => (
    machine.machinename === machinename
  ));

  if (exactIndex > -1) {
    return exactIndex;
  }

  return (machines || []).findIndex((machine) => (
    isSameMachineName(machine.machinename, machinename, isLineDashboard)
  ));
};

const isEventForSelectedMachine = (data, state) => (
  data && data.machinename && isSameMachineName(
    data.machinename,
    state.machineName,
    state.isLineDashboard,
  )
);

const getCurrentMachine = (state, eventMachineName) => {
  const index = findMachineIndex(
    state.machines,
    eventMachineName || state.machineName,
    state.isLineDashboard,
  );

  return {
    ...(index > -1 ? state.machines[index] : {}),
    ...getObjectOrEmpty(state.machinedata),
  };
};

const getCurrentProduction = (currentMachine, state) => ({
  ...getShopfloorProduction(currentMachine),
  ...getObjectOrEmpty(state.productionstatus),
  stdcycletime: getFirstPositiveNumber(
    state.inProgressData?.stdcycletime,
    state.inProgressData?.stdCycletime,
    0,
  ),
  stdCycletime: getFirstPositiveNumber(
    state.inProgressData?.stdcycletime,
    state.inProgressData?.stdCycletime,
    0,
  ),
});

const mergeInProgressPlanWithStdCycleTime = (plan, state) => ({
  ...plan,
  stdcycletime: getFirstPositiveNumber(
    plan?.stdcycletime,
    plan?.stdCycletime,
    plan?.stdCycleTime,
    state.inProgressData?.stdcycletime,
    state.inProgressData?.stdCycletime,
    state.inProgressData?.stdCycleTime,
    0,
  ),
  stdCycletime: getFirstPositiveNumber(
    plan?.stdcycletime,
    plan?.stdCycletime,
    plan?.stdCycleTime,
    state.inProgressData?.stdcycletime,
    state.inProgressData?.stdCycletime,
    state.inProgressData?.stdCycleTime,
    0,
  ),
});

const updateMachineInList = (commit, state, machinePayload, eventMachineName) => {
  const index = findMachineIndex(
    state.machines,
    eventMachineName || machinePayload.machinename,
    state.isLineDashboard,
  );

  if (index > -1) {
    commit('SET_MACHINE_IN_LIST', {
      index,
      payload: {
        ...state.machines[index],
        ...machinePayload,
      },
    });
  }
};

const getAsmTimeTarget = (data, currentProduction) => {
  const activeCavity = toNumberOrZero(getFirstDefinedValue(
    data.activecavity,
    currentProduction.activecavity,
    1,
  ));
  const shiftAvailableTime = toFiniteNumber(data.shiftAvailableTime);
  const sctm = toFiniteNumber(data.sctm);

  const explicitTarget = toFiniteNumber(getFirstDefinedValue(data.targetQty, data.targetqty, null));
  if (explicitTarget !== null) {
    return explicitTarget;
  }

  if (shiftAvailableTime && shiftAvailableTime > 0 && sctm && sctm > 0) {
    return Math.floor((shiftAvailableTime / sctm) * (activeCavity || 1));
  }

  return getFirstDefinedValue(
    data.timeTarget,
    data.stdproduction,
    data.targetquantity,
    currentProduction.timeTarget,
    currentProduction.stdproduction,
    currentProduction.targetquantity,
    currentProduction.targetQuantityInPlan,
    currentProduction.plannedquantity,
    0,
  );
};

const getUpdatedProductionFromAsm = (data, currentProduction, currentMachine) => {
  const produced = toNumberOrZero(getFirstDefinedValue(
    data.qty,
    data.produced,
    data.producedqty,
    currentProduction.produced,
    currentProduction.actualquantity,
    currentProduction.planWiseActual,
    currentMachine.producedqty,
    0,
  ));

  const rejected = toNumberOrZero(getFirstDefinedValue(
    data.rqty,
    data.rejected,
    data.rejectedqty,
    currentProduction.rejected,
    currentProduction.rejectedqty,
    currentMachine.rejectedqty,
    0,
  ));

  const plannedquantity = toNumberOrZero(getFirstDefinedValue(
    data.plannedquantity,
    data.targetquantity,
    data.targetQuantityInPlan,
    currentProduction.plannedquantity,
    currentProduction.targetquantity,
    currentProduction.targetQuantityInPlan,
    currentMachine.plannedquantity,
    0,
  ));

  const timeTarget = toNumberOrZero(getAsmTimeTarget(data, currentProduction));

  return {
    ...currentProduction,
    planid: getFirstDefinedValue(data.planid, currentProduction.planid, currentMachine.planid, ''),
    partname: getFirstDefinedValue(data.partname, currentProduction.partname, currentMachine.partname, '-'),
    color: getFirstDefinedValue(data.color, currentProduction.color, ''),
    produced,
    actualquantity: produced,
    planWiseActual: produced,
    rejected,
    rejectedqty: rejected,
    rqty: rejected,
    plannedquantity,
    targetquantity: plannedquantity,
    targetQuantityInPlan: plannedquantity,
    timeTarget,
    stdproduction: timeTarget,
    activecavity: getFirstDefinedValue(data.activecavity, currentProduction.activecavity, 0),
    cycletime: getFirstDefinedValue(data.cycletime, data.sctm, currentProduction.cycletime, 0),
    cycletimeinms: getFirstDefinedValue(data.cycletimeinms, currentProduction.cycletimeinms, 0),
    stdCycletime: toNumberOrZero(getFirstDefinedValue(
      data.sctm,
      data.cycletimeinms,
      data.cycletime,
      0,
    )) / 1000,
  };
};

const applyNoPlanStatus = (machine, machineStatus = []) => {
  const status = (machineStatus || []).find((item) => (
    item.machinename === machine.machinename
  ));

  if (!status) {
    return machine;
  }

  return {
    ...machine,
    missedproductioncount: status.missedproductioncount,
    missedproductionstarttime: status.missedproductionstarttime,
    missedproductionlasttime: status.missedproductionlasttime,
    machinestatus: status.status === 'noPlan' ? 'NOPLAN' : machine.machinestatus,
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
    nextplandata: [],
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
    },
    SET_CONFIG: set('config'),
    SET_LABEL: set('label'),
    SET_ERROR: set('error'),
    SET_LOADING: set('loading'),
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
      const eventType = `${data.type || ''}`.trim().toLowerCase();

      const sameShift = isSameShift(data, state);
      const sameDate = isSameDate(data, state);
      const sameMachine = isEventForSelectedMachine(data, state);

      if (!sameShift || !sameDate || !sameMachine) {
        return false;
      }

      if (elementName === 'cycletime') {
        if (eventType === 'shift') {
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
      const currentMachine = getCurrentMachine(state, data.machinename);
      const currentProduction = getCurrentProduction(currentMachine, state);
      const updatedProduction = getUpdatedProductionFromAsm(
        data,
        currentProduction,
        currentMachine,
      );

      const eventWorkingTime = toNumberOrZero(getFirstDefinedValue(
        data.workingTime,
        data.availabletime,
        data.shiftAvailableTime,
        0,
      ));
      const workingTime = eventWorkingTime || await dispatch('GET_AVAILABLE_TIME');
      const runtime = getFirstDefinedValue(data.runtime, data.actm_sum, currentMachine.runtime, 0);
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
        anetwt_sum: getFirstDefinedValue(data.anetwt_sum, currentMachine.anetwt_sum, 0),
        availability: getFirstDefinedValue(data.availability, currentMachine.availability, null),
        oee: getFirstDefinedValue(data.oee, currentMachine.oee, null),
        updatedAt: data.updatedAtTimestamp || data.updatedAt || state.currentTime,
        production: [updatedProduction],
      };

      const mappedMachine = mapShopfloorMachine(machinePayload, workingTime);

      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);
      commit('SET_INPROGRESS_PLAN_DATA', mergeInProgressPlanWithStdCycleTime(
        mappedMachine.inProgressPlan,
        state,
      ));
      updateMachineInList(commit, state, mappedMachine.machine, data.machinename);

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
      commit('SET_PRODUCTIONSTATUS_DATA', {
        ...(state.productionstatus || {}),
        machinename: machinePayload.machinename,
        machinestatus,
      });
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

      const workingTime = toNumberOrZero(data.workingTime) || await dispatch('GET_AVAILABLE_TIME');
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

      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);
      updateMachineInList(commit, state, mappedMachine.machine, data.machinename);

      return true;
    },

    async GET_MACHINE_MASTER_DATA({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?sortquery=sequence==1',
        },
        { root: true },
      );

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

        commit('SET_DAY_START', getters.shiftStartTime);

        await dispatch('GET_MACHINE_STATUS');
        await dispatch('GET_MACHINE_DATA');

        await Promise.all([
          dispatch('GET_CYCLETIME_DATA'),
          dispatch('GET_DOWNTIME_DATA'),
          dispatch('GET_SCRAP_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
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

    async REFRESH_SELECTED_MACHINE_DATA({ dispatch }) {
      await dispatch('GET_MACHINE_STATUS');
      await dispatch('GET_MACHINE_DATA');

      await Promise.all([
        dispatch('GET_CYCLETIME_DATA'),
        dispatch('GET_PRODUCTIONSTATUS_DATA'),
        dispatch('GET_TODAY_DOWNTIME_DATA'),
      ]);
      await dispatch('GET_PLANNED_EVENT_DATA');
    },

    async GET_CONFIG({ commit }) {
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
    },

    async GET_LABEL({ commit }) {
      commit('SET_LABEL', dashboardLabels);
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

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload,
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('shiftliveshopfloor');
      }

      const { machines = [] } = JSON.parse(reportData);

      if (!machines.length) {
        throw new Error('machines');
      }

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
      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);
      commit('SET_INPROGRESS_PLAN_DATA', mergeInProgressPlanWithStdCycleTime(
        mappedMachine.inProgressPlan,
        state,
      ));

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

      commit('SET_SUMMARY_DATA', {
        ...(state.summaryData || {}),
        machinestatus: mappedMachine.production.machinestatus || state.summaryData?.machinestatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);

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
        commit('SET_PLANNED_EVENT', buildPlannedEvent(state, getters));
        return false;
      }

      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=machinename==%22${machineName}%22%26%26status==%22notStarted%22&sortquery=sortindex==1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );

      const nextPlanRecords = Array.isArray(records) ? records : records?.results || [];

      if (nextPlanRecords.length) {
        const normalizedNextPlan = normalizePlanData(nextPlanRecords[0]);

        commit('SET_NEXTPLAN_DATA', normalizedNextPlan);
        commit('SET_PLANNED_EVENT', buildPlannedEvent(
          {
            ...state,
            nextplandata: normalizedNextPlan,
          },
          getters,
        ));
        return true;
      }

      commit('SET_NEXTPLAN_DATA', null);
      commit('SET_PLANNED_EVENT', buildPlannedEvent(
        {
          ...state,
          nextplandata: null,
        },
        getters,
      ));
      return false;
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
        return false;
      }

      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid==%22${planid}%22%26%26machinename==%22${machineName}%22%26%26status==%22inProgress%22&sortquery=sortindex==1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );

      const inProgressPlanRecords = Array.isArray(records) ? records : records?.results || [];
      const planRecord = inProgressPlanRecords[0];

      if (!planRecord) {
        return false;
      }

      const standardCycleTime = Number(
        planRecord.stdcycletime
        ?? planRecord.stdCycletime
        ?? planRecord.stdCycleTime
        ?? 0,
      );

      commit('SET_INPROGRESS_PLAN_DATA', mergeInProgressPlanWithStdCycleTime({
        ...inProgressPlan,
        ...planRecord,
        stdcycletime: standardCycleTime,
        stdCycletime: standardCycleTime,
      }, state));
      commit('SET_PLANNED_EVENT', buildPlannedEvent(state, getters));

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
      const currentDate = state.currentDate || Number(moment().format('YYYYMMDD'));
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
      const today = state.currentDate || Number(moment().format('YYYYMMDD'));
      console.log('Today:', state.currentDate);
      const machineName = (state.machineData && state.machineData.machinename)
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
      console.log('Downtime Records:', records);
      commit('SET_TODAY_DOWNTIME_DATA', records || []);
      return true;
    },

    async GET_PLANNED_EVENT_DATA({
      commit,
      dispatch,
      state,
      getters,
    }) {
      const today = state.currentDate || Number(moment().format('YYYYMMDD'));
      const machineName = (state.machineData && state.machineData.machinename)
        || state.machineName;

      if (!today || !machineName) {
        commit('SET_PLANNED_EVENT', []);
        return false;
      }
      const shiftStart = getters.shiftStartTimestamp;
      const shiftEnd = shiftStart + 86400000;
      const [completedRecords, abortedRecords] = await Promise.all([
        dispatch(
          'element/getRecords',
          {
            elementName: 'planning',
            query: `?query=status==%22complete%22%26%26machinename==%22${machineName}%22%26%26actualstart%3C${shiftEnd}%26%26actualend%3E${shiftStart}&sortquery=sortindex==1&pagenumber=1&pagesize=1`,
          },
          { root: true },
        ),
      ]);

      const planningRecords = [
        ...(Array.isArray(completedRecords) ? completedRecords : completedRecords?.results || []),
        ...(Array.isArray(abortedRecords) ? abortedRecords : abortedRecords?.results || []),
      ];

      const latestCompletedPlan = pickLatestPlanningPlan(planningRecords);

      commit('SET_PLANNED_EVENT', buildPlanningEventTimeline(
        latestCompletedPlan,
        state,
        getters,
      ));
      return true;
    },

    async GET_SCRAP_DATA({
      commit, dispatch, state, rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const currentDate = state.currentDate || Number(moment().format('YYYYMMDD'));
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
    async GET_MACHINE_STATUS({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machinestatus',
        },
        { root: true },
      );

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

    shiftStartTime: (_, { activeShiftConfig }) => activeShiftConfig?.starttime || null,

    shiftStartTimestamp: ({ currentDate }, { shiftStartTime }) => (
      getShiftTimestamp(currentDate, shiftStartTime)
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
