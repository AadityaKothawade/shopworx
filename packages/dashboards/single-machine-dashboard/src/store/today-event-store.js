import moment from 'moment';
import {
  getDummyDowntimeRecords,
  isDummyDataEnabled,
} from '../service/dummy-data.service';
import {
  getLatestTerminalPlan,
  getPlanningPlansForWindow,
  getScheduledPlansForWindow,
  getTerminalPlans,
} from '../service/planning.service';
import {
  getFirstFiniteTimestamp,
} from '../utils/number.util';
import {
  getSelectedDashboardMachines,
} from '../utils/machine.util';
import {
  getPlanEndTimestamp,
  getPlanScheduledEndTimestamp,
  getPlanScheduledStartTimestamp,
  getPlanStartTimestamp,
  hasPlanTimelineStart,
  isTerminalPlanStatus,
  normalizeNextPlanData,
  normalizePlanData,
  pickNextScheduledPlan,
} from '../utils/planning.util';
import { getPlanningEtaTimestamp } from '../utils/production.util';

const DAY_IN_MS = 86400000;
const COMPLETED_PLAN_COLOR = '#007bff';
const ABORTED_PLAN_COLOR = '#bf0025';
const CURRENT_PLAN_COLOR = '#038F33';
const NEXT_PLAN_COLOR = '#ffc107';

const asArray = (value) => {
  if (Array.isArray(value)) {
    return value;
  }

  return value ? [value] : [];
};

const makeEmptySegment = (start, end) => ({
  partname: '',
  pStart: start,
  keystart: new Date(start),
  pEnd: end,
  duration: end - start,
  color: '',
  empty: true,
});

const getTerminalPlanColor = (plan = {}) => (
  `${plan.status || ''}`.trim().toLowerCase().includes('abort')
    ? ABORTED_PLAN_COLOR
    : COMPLETED_PLAN_COLOR
);

const getPlanSegment = ({
  plan,
  start,
  end,
  color,
  shiftStart,
  shiftEnd,
  actualStart = null,
  actualEnd = null,
  fullWidth = false,
}) => {
  if (!start || !end) {
    return null;
  }

  const clippedStart = Math.max(shiftStart, start);
  const clippedEnd = Math.min(shiftEnd, end);

  if (clippedEnd <= clippedStart) {
    return null;
  }

  const partname = plan?.partname || '';
  const isEmpty = partname === '-';

  return {
    partname: isEmpty ? '' : partname,
    pStart: clippedStart,
    keystart: new Date(clippedStart),
    pEnd: clippedEnd,
    duration: clippedEnd - clippedStart,
    color: isEmpty ? '' : color,
    empty: isEmpty,
    actualStart,
    actualEnd,
    fullWidth,
  };
};

const getCurrentPlanEnd = ({
  currentPlan,
  currentTime,
  dashboardState,
}) => {
  const etaSeconds = getPlanningEtaTimestamp(currentPlan, dashboardState);

  if (etaSeconds > 0) {
    return currentTime + (etaSeconds * 1000);
  }

  return getFirstFiniteTimestamp(
    dashboardState.productionstatus?.eta,
    getPlanEndTimestamp(currentPlan),
  );
};

const getTerminalPlanSegments = ({
  terminalPlans,
  shiftStart,
  shiftEnd,
}) => terminalPlans
  .filter((plan) => isTerminalPlanStatus(plan?.status))
  .sort((left, right) => getPlanStartTimestamp(left) - getPlanStartTimestamp(right))
  .map((plan) => {
    const start = getPlanStartTimestamp(plan);
    const end = getPlanEndTimestamp(plan);

    return getPlanSegment({
      plan,
      start,
      end,
      color: getTerminalPlanColor(plan),
      shiftStart,
      shiftEnd,
      actualStart: start,
      actualEnd: end,
    });
  })
  .filter(Boolean);

const getNextPlanSegments = ({
  nextPlans,
  currentPlan,
  currentPlanEnd,
  hasCurrentPlan,
  hasTerminalPlans,
  shiftStart,
  shiftEnd,
}) => {
  const currentPlanId = currentPlan?.planid;
  const scheduledPlans = nextPlans
    .map((plan) => normalizePlanData(plan))
    .filter(Boolean)
    .filter((plan) => !isTerminalPlanStatus(plan?.status))
    .filter((plan) => plan?.planid !== currentPlanId)
    .sort((left, right) => (
      getPlanScheduledStartTimestamp(left) - getPlanScheduledStartTimestamp(right)
    ));

  if (!scheduledPlans.length) {
    return [];
  }

  if (!hasTerminalPlans && !hasCurrentPlan) {
    const nextPlan = scheduledPlans[0];

    return [getPlanSegment({
      plan: nextPlan,
      start: shiftStart,
      end: shiftEnd,
      color: NEXT_PLAN_COLOR,
      shiftStart,
      shiftEnd,
      fullWidth: true,
    })].filter(Boolean);
  }

  return scheduledPlans
    .map((plan, index) => {
      const scheduledStart = getFirstFiniteTimestamp(
        plan.scheduledstart,
        getPlanScheduledStartTimestamp(plan),
      );
      const scheduledEnd = getFirstFiniteTimestamp(
        plan.scheduledend,
        getPlanScheduledEndTimestamp(plan),
      );
      const followingStart = getFirstFiniteTimestamp(
        getPlanScheduledStartTimestamp(scheduledPlans[index + 1]),
      );

      const start = hasCurrentPlan
        ? Math.max(currentPlanEnd, scheduledStart || currentPlanEnd)
        : scheduledStart;

      const end = getFirstFiniteTimestamp(
        scheduledEnd,
        followingStart,
        shiftEnd,
      );

      return getPlanSegment({
        plan,
        start,
        end,
        color: NEXT_PLAN_COLOR,
        shiftStart,
        shiftEnd,
      });
    })
    .filter(Boolean);
};

const getCurrentPlanSegment = ({
  currentPlan,
  currentPlanStart,
  currentPlanEnd,
  shiftStart,
  shiftEnd,
}) => getPlanSegment({
  plan: currentPlan,
  start: currentPlanStart,
  end: currentPlanEnd,
  color: CURRENT_PLAN_COLOR,
  shiftStart,
  shiftEnd,
});

const fillTimelineGaps = ({
  planSegments,
  shiftStart,
  shiftEnd,
}) => {
  const bars = [];

  planSegments
    .sort((left, right) => left.pStart - right.pStart)
    .forEach((segment) => {
      if (segment.fullWidth) {
        bars.push({
          ...segment,
          pStart: shiftStart,
          keystart: new Date(shiftStart),
          pEnd: shiftEnd,
          duration: shiftEnd - shiftStart,
          displayStart: segment.pStart,
          displayEnd: segment.pEnd,
        });
        return;
      }

      const previousEnd = bars.length ? bars[bars.length - 1].pEnd : shiftStart;
      const segmentStart = Math.max(segment.pStart, previousEnd);

      if (segmentStart > previousEnd) {
        bars.push(makeEmptySegment(previousEnd, segmentStart));
      }

      if (segment.pEnd > segmentStart) {
        bars.push({
          ...segment,
          pStart: segmentStart,
          keystart: new Date(segmentStart),
          duration: segment.pEnd - segmentStart,
        });
      }
    });

  const finalEnd = bars.length ? bars[bars.length - 1].pEnd : shiftStart;

  if (shiftEnd > finalEnd) {
    bars.push(makeEmptySegment(finalEnd, shiftEnd));
  }

  return bars;
};

const buildPlanningEventTimeline = (terminalPlans = null, state = {}, getters = {}) => {
  const safeState = state || {};
  const safeGetters = getters || {};
  const currentTime = safeState.currentTime || Date.now();
  const timelineStart = safeGetters.businessDayStartTimestamp
    || safeGetters.shiftStartTimestamp
    || currentTime;
  const timelineEnd = timelineStart + DAY_IN_MS;
  const currentPlan = safeState.inProgressData;
  const nextPlans = asArray(safeState.nextplandata)
    .map((plan) => normalizePlanData(plan))
    .filter(Boolean)
    .filter((plan) => !isTerminalPlanStatus(plan?.status));
  const currentPlanStart = getPlanStartTimestamp(currentPlan);
  const currentPlanEnd = getCurrentPlanEnd({
    currentPlan,
    currentTime,
    dashboardState: safeState,
  });
  const hasCurrentPlan = Boolean(currentPlan && currentPlanStart && currentPlanEnd);
  const terminalSegments = getTerminalPlanSegments({
    terminalPlans: asArray(terminalPlans),
    shiftStart: timelineStart,
    shiftEnd: timelineEnd,
  });
  const nextSegments = getNextPlanSegments({
    nextPlans,
    currentPlan,
    currentPlanEnd: hasCurrentPlan ? currentPlanEnd : timelineStart,
    hasCurrentPlan,
    hasTerminalPlans: terminalSegments.length > 0,
    shiftStart: timelineStart,
    shiftEnd: timelineEnd,
  });
  const currentSegment = hasCurrentPlan
    ? getCurrentPlanSegment({
      currentPlan,
      currentPlanStart,
      currentPlanEnd,
      shiftStart: timelineStart,
      shiftEnd: timelineEnd,
    })
    : null;

  return fillTimelineGaps({
    planSegments: terminalSegments
      .concat(nextSegments)
      .concat(currentSegment ? [currentSegment] : []),
    shiftStart: timelineStart,
    shiftEnd: timelineEnd,
  });
};

export default {
  namespaced: true,

  state: {
    todayDowntimeData: [],
    plannedEvent: [],
  },

  mutations: {
    SET_TODAY_DOWNTIME_DATA(state, payload) {
      state.todayDowntimeData = payload;
    },
    SET_PLANNED_EVENT(state, payload) {
      state.plannedEvent = payload;
    },
  },

  actions: {
    async GET_TODAY_DOWNTIME_DATA({
      commit,
      dispatch,
      rootGetters,
      rootState,
    }) {
      const dashboardState = rootState.singleMachineDashboard || {};
      const today = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const { statusMachine } = getSelectedDashboardMachines(
        dashboardState.machines,
        dashboardState,
      );
      const machineName = statusMachine?.machinename
        || dashboardState.machinedata?.machinename
        || dashboardState.machineName;

      if (!today || !machineName) {
        commit('SET_TODAY_DOWNTIME_DATA', []);
        return false;
      }

      if (isDummyDataEnabled(dashboardState.config)) {
        commit('SET_TODAY_DOWNTIME_DATA', getDummyDowntimeRecords(
          rootGetters['singleMachineDashboard/businessDayStartTimestamp'],
        ));
        return true;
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
      rootState,
      rootGetters,
    }) {
      const dashboardState = rootState.singleMachineDashboard || {};
      const productionstatus = dashboardState.productionStatus?.productionstatus
        || dashboardState.productionstatus
        || null;
      const machineName = dashboardState.machinedata?.machinename
        || productionstatus?.machinename
        || dashboardState.machineName;
      const inProgressPlanId = dashboardState.inProgressData?.planid
        || productionstatus?.planid
        || null;
      const shiftStart = rootGetters['singleMachineDashboard/businessDayStartTimestamp']
        || rootGetters['singleMachineDashboard/shiftStartTimestamp'];
      const shiftEnd = shiftStart ? shiftStart + DAY_IN_MS : null;
      let terminalPlans = [];
      let scheduledPlans = [];
      let nextScheduledPlan = null;

      if (machineName && shiftStart) {
        const planningWindow = await getPlanningPlansForWindow({
          dispatch,
          machineName,
          shiftStart,
          shiftEnd,
          inProgressPlanId,
          config: dashboardState.config,
        });

        terminalPlans = planningWindow.terminalPlans;
        const normalizedScheduledPlans = planningWindow.scheduledPlans
          .map((plan) => normalizePlanData(plan))
          .filter(Boolean);
        const nextPlanCandidates = normalizedScheduledPlans
          .filter((plan) => plan?.planid !== inProgressPlanId)
          .filter((plan) => !isTerminalPlanStatus(plan?.status));

        scheduledPlans = normalizedScheduledPlans.filter((plan) => (
          hasPlanTimelineStart(plan)
        ));
        nextScheduledPlan = normalizeNextPlanData(pickNextScheduledPlan(
          nextPlanCandidates,
          dashboardState.currentTime || Date.now(),
        ));

        const fallbackNextPlans = asArray(dashboardState.nextplandata)
          .map((plan) => normalizePlanData(plan))
          .filter(Boolean)
          .filter((plan) => !isTerminalPlanStatus(plan?.status));

        if (!scheduledPlans.length && fallbackNextPlans.length) {
          scheduledPlans = fallbackNextPlans;
          nextScheduledPlan = nextScheduledPlan || normalizeNextPlanData(pickNextScheduledPlan(
            fallbackNextPlans,
            dashboardState.currentTime || Date.now(),
          ));
        }
      }

      const timeline = buildPlanningEventTimeline(
        terminalPlans,
        {
          ...dashboardState,
          productionstatus,
          nextplandata: scheduledPlans,
        },
        {
          businessDayStartTimestamp:
            rootGetters['singleMachineDashboard/businessDayStartTimestamp'],
          shiftStartTimestamp:
            rootGetters['singleMachineDashboard/shiftStartTimestamp'],
        },
      );

      commit('SET_PLANNED_EVENT', timeline);
      commit('singleMachineDashboard/SET_NEXTPLAN_DATA', nextScheduledPlan, { root: true });

      return true;
    },

    async GET_TERMINAL_PLANS({
      dispatch,
      rootState,
      rootGetters,
    }) {
      const dashboardState = rootState.singleMachineDashboard || {};
      const today = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const machineName = dashboardState.machinedata?.machinename
        || dashboardState.machineName;

      if (!today || !machineName) {
        return [];
      }

      const shiftStart = rootGetters['singleMachineDashboard/businessDayStartTimestamp']
        || rootGetters['singleMachineDashboard/shiftStartTimestamp'];

      if (!shiftStart) {
        return [];
      }

      return getTerminalPlans({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd: shiftStart + DAY_IN_MS,
        config: dashboardState.config,
      });
    },

    async GET_LATEST_TERMINAL_PLAN({
      dispatch,
      rootState,
      rootGetters,
    }) {
      const dashboardState = rootState.singleMachineDashboard || {};
      const today = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const machineName = dashboardState.machinedata?.machinename
        || dashboardState.machineName;

      if (!today || !machineName) {
        return null;
      }

      const shiftStart = rootGetters['singleMachineDashboard/businessDayStartTimestamp']
        || rootGetters['singleMachineDashboard/shiftStartTimestamp'];

      if (!shiftStart) {
        return null;
      }

      return getLatestTerminalPlan({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd: shiftStart + DAY_IN_MS,
        config: dashboardState.config,
      });
    },

    async GET_SCHEDULED_PLANS_FOR_TIMELINE({
      dispatch,
      rootGetters,
      rootState,
    }, machineName) {
      const shiftStart = rootGetters['singleMachineDashboard/businessDayStartTimestamp']
        || rootGetters['singleMachineDashboard/shiftStartTimestamp'];
      const currentDate = rootState.singleMachineDashboard?.currentDate || null;

      if (!machineName || !shiftStart) {
        return [];
      }

      return getScheduledPlansForWindow({
        dispatch,
        machineName,
        shiftStart,
        shiftEnd: shiftStart + DAY_IN_MS,
        currentDate,
        config: rootState.singleMachineDashboard?.config,
      });
    },
  },
};
