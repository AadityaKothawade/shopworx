import moment from 'moment';
import {
  getFirstDefinedValue,
  getFirstPositiveNumber,
  toFiniteNumber,
  toNumberOrZero,
} from './number.util';

export const getEfficiencyValue = (production = {}, fallback = 0) => {
  const actualQuantity = toFiniteNumber(
    production.actualquantity ?? production.produced,
  );

  const targetQuantity = toFiniteNumber(
    production.timeTarget ?? production.stdproduction,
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

export const getTotalResinWeight = (actualQuantity, netWeight) => {
  if (!actualQuantity || !netWeight) {
    return '-';
  }

  return Math.round(((actualQuantity * netWeight) / 1000) * 1000) / 1000;
};

export const getPlanningEtaTimestamp = (plan, state = {}) => {
  const plannedQty = toNumberOrZero(getFirstDefinedValue(
    plan?.plannedquantity,
    0,
  ));
  const actualQty = toNumberOrZero(getFirstDefinedValue(
    plan?.actualquantity,
    plan?.planWiseActual,
    state.productionstatus?.actualquantity,
    state.productionstatus?.planWiseActual,
    0,
  ));
  const standardCycleTime = toNumberOrZero(getFirstDefinedValue(
    plan?.stdcycletime,
    state.productionstatus?.stdcycletime,
    0,
  ));
  const activeCavity = toNumberOrZero(getFirstDefinedValue(
    plan?.activecavity,
    state.productionstatus?.activecavity,
    1,
  )) || 1;
  const remainingQty = Math.max(plannedQty - actualQty, 0);
  const etaSeconds = (remainingQty * standardCycleTime) / activeCavity;

  return etaSeconds > 0 ? etaSeconds : 0;
};

export const formatEtaDateTime = (timestamp) => {
  const numericTimestamp = Number(timestamp);

  if (!Number.isFinite(numericTimestamp) || numericTimestamp <= 0) {
    return '-';
  }

  return moment(numericTimestamp).format('DD-MMM-YYYY hh:mm A');
};

export const getEtaReadFromSources = (remainingDuration, plan = {}, state = {}) => {
  const now = state.currentTime || Date.now();
  const remainingDurationValue = Number(remainingDuration);

  if (Number.isFinite(remainingDurationValue) && remainingDurationValue > 0) {
    return formatEtaDateTime(now + remainingDurationValue);
  }

  const etaSeconds = getPlanningEtaTimestamp(plan, state);
  return etaSeconds > 0 ? formatEtaDateTime(now + (etaSeconds * 1000)) : '-';
};

export const getPlanningNetWeight = (plan = {}, fallback = 0) => getFirstPositiveNumber(
  plan?.netweight,
  plan?.netWeight,
  fallback,
  0,
);

export const getCurrentDateScrapTotal = (records = [], currentDate, machineName, partname) => {
  const reportDate = currentDate
    ? moment(currentDate.toString(), 'YYYYMMDD').format('D-M-YYYY')
    : '';

  if (!reportDate || !machineName || !partname || partname === '-') {
    return '-';
  }

  const totalRejected = (records || [])
    .filter((item) => (
      item?.date === reportDate
      && item?.machinename === machineName
      && item?.partname === partname
    ))
    .reduce((sum, item) => sum + toNumberOrZero(getFirstDefinedValue(
      item?.rejected,
      item?.rejectionqty,
      item?.totalrejection,
      0,
    )), 0);

  return totalRejected > 0 ? totalRejected : 0;
};

const normalizePartMatrixValue = (value) => `${value ?? ''}`
  .trim()
  .toLowerCase()
  .replace(/[\s_-]/g, '');

export const findMatchingPartMatrix = (records = [], plan = {}) => {
  const normalizedMachineName = normalizePartMatrixValue(plan.machinename);
  const normalizedMoldName = normalizePartMatrixValue(
    plan.moldname || plan.toolname || plan.equipmentname,
  );

  return (records || []).find((record) => (
    normalizePartMatrixValue(record.partname) === normalizePartMatrixValue(plan.partname)
    && (
      !normalizedMachineName
      || normalizePartMatrixValue(record.machinename) === normalizedMachineName
    )
    && (!normalizedMoldName || normalizePartMatrixValue(
      record.moldname || record.toolname || record.equipmentname,
    ) === normalizedMoldName)
  )) || (records || [])[0] || null;
};

export const getCavityStatus = (activeCavity, cavityTotal) => {
  if (!activeCavity && !cavityTotal) {
    return '-';
  }

  return `${activeCavity || 0}/${cavityTotal || 0}`;
};

export const computeMachineStats = (machine) => {
  const {
    runtime,
    workingTime,
    performance: p,
    quality: q,
    anetwt_sum: netWeight,
    producedqty,
    rejectedqty,
  } = machine;
  const availability = ((runtime / workingTime) * 100 >= 100 ? 100
    : (runtime / workingTime) * 100) || 0;
  const performance = p || 0;
  const quality = q || 0;
  const oee = (availability * performance * quality) / 10000 || 0;
  const runtimeperhour = runtime === 0 ? 1 : runtime / 3600000;
  const weightperhour = ((netWeight / runtimeperhour) / 1000) > 0
    ? ((netWeight / runtimeperhour) / 1000) : 0 || 0;
  const weightinkgs = ((netWeight) / 1000) > 0
    ? ((netWeight) / 1000) : 0 || 0;
  const acceptqty = producedqty - rejectedqty;
  const acceptedweightinkgs = (((netWeight / producedqty) * acceptqty) / 1000) > 0
    ? (((netWeight / producedqty) * acceptqty) / 1000) : 0 || 0;

  return {
    ...machine,
    availability,
    performance,
    quality,
    oee,
    weightperhour,
    weightinkgs,
    acceptedweightinkgs,
  };
};
