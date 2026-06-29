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

export const isTerminalPlanStatus = (status) => ['complete', 'abort', 'aborted'].includes(
  normalizePlanStatus(status),
);

export const normalizeNextPlanData = (plan) => {
  const normalizedPlan = normalizePlanData(plan);

  if (!normalizedPlan || isTerminalPlanStatus(normalizedPlan.status)) {
    return null;
  }

  return normalizedPlan;
};

export const getPlanStartTimestamp = (plan = {}) => {
  const safePlan = plan || {};

  return getFirstFiniteTimestamp(
    safePlan.actualstart,
    safePlan.scheduledstart,
  );
};

export const getPlanEndTimestamp = (plan = {}) => {
  const safePlan = plan || {};

  return getFirstFiniteTimestamp(
    safePlan.actualend,
    safePlan.scheduledend,
  );
};

export const getPlanScheduledStartTimestamp = (plan = {}) => {
  const safePlan = plan || {};

  return getFirstFiniteTimestamp(
    safePlan.scheduledstart,
    safePlan.actualstart,
  );
};

export const getPlanScheduledEndTimestamp = (plan = {}) => {
  const safePlan = plan || {};

  return getFirstFiniteTimestamp(
    safePlan.scheduledend,
    safePlan.actualend,
  );
};

export const pickNextScheduledPlan = (plans = [], currentTime = Date.now()) => {
  const normalizedPlans = (plans || [])
    .map((plan) => normalizePlanData(plan));

  if (!normalizedPlans.length) {
    return null;
  }

  const plansWithScheduledStart = normalizedPlans.filter((plan) => (
    getPlanScheduledStartTimestamp(plan)
  ));

  if (!plansWithScheduledStart.length) {
    return normalizedPlans[0];
  }

  const upcomingPlans = plansWithScheduledStart
    .filter((plan) => getPlanScheduledStartTimestamp(plan) >= currentTime)
    .sort((left, right) => (
      getPlanScheduledStartTimestamp(left) - getPlanScheduledStartTimestamp(right)
    ));

  if (upcomingPlans.length) {
    return upcomingPlans[0];
  }

  return plansWithScheduledStart
    .sort((left, right) => (
      getPlanScheduledStartTimestamp(right) - getPlanScheduledStartTimestamp(left)
    ))[0];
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
