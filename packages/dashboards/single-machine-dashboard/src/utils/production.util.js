import moment from 'moment';
import {
  toFiniteNumber,
  toNumberOrZero,
} from './number.util';

export const getEfficiencyValue = (production = {}, fallback = 0) => {
  const actualQuantity = toFiniteNumber(production.actualquantity);
  const targetQuantity = toFiniteNumber(production.timeTarget);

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

export const getTotalResinWeight = (actualQuantity, netWeight, resinSource = null) => {
  const anetWeightSum = toFiniteNumber(resinSource?.anetwt_sum);
  const cycleCount = toFiniteNumber(resinSource?.sctm_count);
  const quantity = toFiniteNumber(resinSource?.qty);

  if (anetWeightSum !== null && cycleCount && quantity !== null) {
    const resin = Math.round((((anetWeightSum / cycleCount) * quantity) / 1000));
    console.log('resinweight from asm formula', {
      anetwt_sum: anetWeightSum,
      sctm_count: cycleCount,
      qty: quantity,
      resin,
    });
    return resin;
  }

  if (!actualQuantity || !netWeight) {
    console.log('resinweight skipped', {
      actualQuantity,
      netWeight,
      anetwt_sum: resinSource?.anetwt_sum,
      sctm_count: resinSource?.sctm_count,
      qty: resinSource?.qty,
    });
    return '-';
  }
  const resin = Math.round(((actualQuantity * netWeight) / 1000) * 1000) / 1000;
  console.log('resinweight from netweight formula', {
    actualQuantity,
    netWeight,
    resin,
  });
  return Math.round(((actualQuantity * netWeight) / 1000) * 1000) / 1000;
};

export const getPlanningEtaTimestamp = (plan) => {
  const plannedQty = toNumberOrZero(plan?.plannedquantity);
  const actualQty = toNumberOrZero(plan?.planWiseActual);
  const standardCycleTime = toNumberOrZero(plan?.stdcycletime);
  const activeCavity = toNumberOrZero(plan?.activecavity) || 1;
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

export const getPlanningNetWeight = (plan = {}, fallback = 0) => (
  toNumberOrZero(plan?.snetwt) || toNumberOrZero(fallback)
);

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
