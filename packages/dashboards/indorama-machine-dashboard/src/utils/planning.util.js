import {
  getFirstDefinedValue,
  getFirstFiniteTimestamp,
  toNumberOrZero,
} from './number.util';

export const normalizePlanData = (plan) => {
  if (!plan) {
    return null;
  }

  const plannedquantity = toNumberOrZero(getFirstDefinedValue(
    plan.plannedquantity,
    0,
  ));

  return {
    ...plan,
    partname: plan.partname || '-',
    plannedquantity,
  };
};

export const normalizePlanStatus = (status) => `${status || ''}`
  .trim()
  .toLowerCase()
  .replace(/[\s_-]+/g, '');

export const getPlanStartTimestamp = (plan = {}) => getFirstFiniteTimestamp(
  plan.actualstart,
  plan.scheduledstart,
);

export const getPlanEndTimestamp = (plan = {}) => getFirstFiniteTimestamp(
  plan.actualend,
  plan.scheduledend,
);

export const pickNextScheduledPlan = (plans = [], currentTime = Date.now()) => {
  const normalizedPlans = (plans || [])
    .map((plan) => normalizePlanData(plan));

  if (!normalizedPlans.length) {
    return null;
  }

  const plansWithStart = normalizedPlans.filter((plan) => getPlanStartTimestamp(plan));

  if (!plansWithStart.length) {
    return normalizedPlans[0];
  }

  const upcomingPlans = plansWithStart
    .filter((plan) => getPlanStartTimestamp(plan) >= currentTime)
    .sort((left, right) => getPlanStartTimestamp(left) - getPlanStartTimestamp(right));

  if (upcomingPlans.length) {
    return upcomingPlans[0];
  }

  return plansWithStart
    .sort((left, right) => getPlanStartTimestamp(right) - getPlanStartTimestamp(left))[0];
};

export const pickLatestPlanningPlan = (plans = []) => {
  const normalizedPlans = (plans || [])
    .map((plan) => normalizePlanData(plan))
    .filter(Boolean);

  if (!normalizedPlans.length) {
    return null;
  }

  return normalizedPlans.reduce((latest, plan) => {
    const latestTime = getFirstFiniteTimestamp(
      latest?.actualend,
      latest?.actualstart,
      latest?.scheduledend,
      latest?.scheduledstart,
    ) || 0;
    const planTime = getFirstFiniteTimestamp(
      plan?.actualend,
      plan?.actualstart,
      plan?.scheduledend,
      plan?.scheduledstart,
    ) || 0;

    return planTime >= latestTime ? plan : latest;
  }, normalizedPlans[0]);
};

export const hasPlanTimelineStart = (plan) => (
  plan && !Array.isArray(plan) && Boolean(getPlanStartTimestamp(plan))
);

export const isInProgressPlan = (plan) => (
  plan && !Array.isArray(plan) && normalizePlanStatus(plan?.status) === 'inprogress'
);
