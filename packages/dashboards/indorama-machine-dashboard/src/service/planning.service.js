import {
  getPlanScheduledEndTimestamp,
  getPlanScheduledStartTimestamp,
  isTerminalPlanStatus,
  normalizePlanStatus,
  pickLatestPlanningPlan,
  pickNextScheduledPlan,
} from '../utils/planning.util';

const DEBUG_PLANNING = true;

const debugPlanning = (...args) => {
  if (DEBUG_PLANNING) {
    console.log('[PLANNING DEBUG]', ...args);
  }
};

const formatTime = (value) => {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return value;
  }

  return new Date(numberValue).toISOString();
};

const getRecordsArray = (records) => (
  Array.isArray(records) ? records : records?.results || []
);

const getPlanningRecords = async (dispatch, query) => {
  debugPlanning('API REQUEST QUERY:', query);

  const records = await dispatch(
    'element/getRecords',
    {
      elementName: 'planning',
      query,
    },
    { root: true },
  );

  const rawRecords = getRecordsArray(records);

  debugPlanning('API RESPONSE:', {
    isArray: Array.isArray(records),
    totalCount: records?.totalCount,
    resultsLength: records?.results?.length,
    rawRecordsLength: rawRecords.length,
  });

  debugPlanning('API RESPONSE PLANS:', rawRecords.map((plan) => ({
    planid: plan.planid,
    status: plan.status,
    normalizedStatus: normalizePlanStatus(plan.status),
    terminal: isTerminalPlanStatus(plan.status),
    machinename: plan.machinename,
    actualstart: plan.actualstart,
    actualstartISO: formatTime(plan.actualstart),
    actualend: plan.actualend,
    actualendISO: formatTime(plan.actualend),
    scheduledstart: plan.scheduledstart,
    scheduledstartISO: formatTime(plan.scheduledstart),
    scheduledend: plan.scheduledend,
    scheduledendISO: formatTime(plan.scheduledend),
  })));

  return records;
};

const filterNotStartedPlans = (records) => getRecordsArray(records)
  .filter((plan) => normalizePlanStatus(plan?.status) === 'notstarted');

const filterNonTerminalPlans = (records) => getRecordsArray(records)
  .filter((plan) => !isTerminalPlanStatus(plan?.status));

const filterPlansByMachine = (records, machineName) => records
  .filter((plan) => `${plan?.machinename || ''}`.trim() === `${machineName || ''}`.trim());

const filterScheduledPlansForWindow = ({
  records,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  const nonTerminalPlans = filterPlansByMachine(
    filterNonTerminalPlans(records),
    machineName,
  );

  debugPlanning('GET_SCHEDULED_PLANS_FOR_WINDOW nonTerminalPlans:', nonTerminalPlans.map((plan) => ({
    planid: plan.planid,
    status: plan.status,
    scheduledstart: plan.scheduledstart,
    scheduledstartISO: formatTime(plan.scheduledstart),
    scheduledend: plan.scheduledend,
    scheduledendISO: formatTime(plan.scheduledend),
    actualstart: plan.actualstart,
    actualstartISO: formatTime(plan.actualstart),
    actualend: plan.actualend,
    actualendISO: formatTime(plan.actualend),
  })));

  const filteredPlans = nonTerminalPlans
    .filter((plan) => {
      const scheduledStart = getPlanScheduledStartTimestamp(plan);
      const scheduledEnd = getPlanScheduledEndTimestamp(plan) || scheduledStart;
      const result = Number.isFinite(scheduledStart)
        && scheduledStart < shiftEnd
        && scheduledEnd >= shiftStart;

      debugPlanning('SCHEDULED WINDOW FILTER CHECK:', {
        planid: plan.planid,
        status: plan.status,
        scheduledStart,
        scheduledStartISO: formatTime(scheduledStart),
        scheduledEnd,
        scheduledEndISO: formatTime(scheduledEnd),
        shiftStart,
        shiftStartISO: formatTime(shiftStart),
        shiftEnd,
        shiftEndISO: formatTime(shiftEnd),
        result,
      });

      return result;
    });

  debugPlanning('GET_SCHEDULED_PLANS_FOR_WINDOW OUTPUT:', filteredPlans);

  return filteredPlans;
};

const hasTerminalPlanWindowOverlap = (plan, shiftStart, shiftEnd) => {
  const actualStart = Number(plan?.actualstart);
  const actualEnd = Number(plan?.actualend);
  const terminal = isTerminalPlanStatus(plan?.status);
  const startValid = Number.isFinite(actualStart);
  const endValid = Number.isFinite(actualEnd);
  const startBeforeWindowEnd = actualStart < shiftEnd;
  const endAfterWindowStart = actualEnd > shiftStart;
  const result = terminal
    && startValid
    && endValid
    && startBeforeWindowEnd
    && endAfterWindowStart;

  debugPlanning('OVERLAP CHECK:', {
    planid: plan?.planid,
    status: plan?.status,
    normalizedStatus: normalizePlanStatus(plan?.status),
    terminal,
    actualStart,
    actualStartISO: formatTime(actualStart),
    actualEnd,
    actualEndISO: formatTime(actualEnd),
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    startValid,
    endValid,
    startBeforeWindowEnd,
    endAfterWindowStart,
    result,
  });

  return result;
};

const filterTerminalPlansForWindow = ({
  records,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  const rawRecords = getRecordsArray(records);

  debugPlanning('FILTER TERMINAL INPUT:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    rawCount: rawRecords.length,
  });

  const filteredRecords = rawRecords
    .filter((plan) => {
      const exactMatch = plan?.machinename === machineName;
      const trimmedMatch = `${plan?.machinename || ''}`.trim()
        === `${machineName || ''}`.trim();

      debugPlanning('MACHINE CHECK:', {
        planid: plan?.planid,
        planMachine: plan?.machinename,
        selectedMachine: machineName,
        exactMatch,
        trimmedMatch,
      });

      return trimmedMatch;
    })
    .filter((plan) => hasTerminalPlanWindowOverlap(plan, shiftStart, shiftEnd));

  debugPlanning('FILTER TERMINAL OUTPUT:', {
    filteredCount: filteredRecords.length,
    filteredPlans: filteredRecords.map((plan) => ({
      planid: plan.planid,
      status: plan.status,
      machinename: plan.machinename,
      actualstart: plan.actualstart,
      actualstartISO: formatTime(plan.actualstart),
      actualend: plan.actualend,
      actualendISO: formatTime(plan.actualend),
    })),
  });

  return filteredRecords;
};

const logTerminalPlans = ({
  machineName,
  shiftStart,
  shiftEnd,
  rawRecords,
  filteredRecords,
}) => {
  console.log('GET_TERMINAL_PLANS', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    rawApiCount: rawRecords.length,
    filteredCount: filteredRecords.length,
  });

  filteredRecords.forEach((plan) => {
    console.log('GET_TERMINAL_PLANS plan', {
      planid: plan.planid,
      status: plan.status,
      actualstart: plan.actualstart,
      actualstartISO: formatTime(plan.actualstart),
      actualend: plan.actualend,
      actualendISO: formatTime(plan.actualend),
    });
  });
};

const buildPlanningWindowQuery = ({
  machineName,
  shiftStart,
  shiftEnd,
  inProgressPlanId = null,
}) => {
  const encodedMachineName = encodeURIComponent(machineName || '');
  const encodedInProgressPlanId = encodeURIComponent(inProgressPlanId || '');
  const completedOrAbortedPlans = `(actualstart%3C${shiftEnd}%26%26actualend%3E${shiftStart})`;
  const inProgressPlans = encodedInProgressPlanId
    ? `(planid==%22${encodedInProgressPlanId}%22%26%26machinename==%22${encodedMachineName}%22)`
    : `(status==%22inProgress%22%26%26actualstart%3C${shiftEnd})`;
  const notStartedPlans = `(status==%22notStarted%22%26%26scheduledstart%3E${shiftStart}%26%26scheduledstart%3C${shiftEnd})`;

  return `?query=${completedOrAbortedPlans}%7C%7C${inProgressPlans}%7C%7C${notStartedPlans}`;
};

const buildTerminalPlansQuery = ({
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  const query = buildPlanningWindowQuery({
    machineName,
    shiftStart,
    shiftEnd,
  });

  debugPlanning('TERMINAL QUERY BUILD:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    query,
  });

  return query;
};

const buildWindowedScheduledPlansQuery = ({
  machineName,
  shiftStart,
  shiftEnd,
  currentDate,
}) => {
  const query = buildPlanningWindowQuery({
    machineName,
    shiftStart,
    shiftEnd,
  });

  debugPlanning('SCHEDULED WINDOW QUERY BUILD:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    currentDate,
    query,
  });

  return query;
};

export const getNextScheduledPlan = async ({
  dispatch,
  machineName,
  currentTime,
  currentDate,
  shiftStart,
  shiftEnd,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    debugPlanning('GET_NEXT_SCHEDULED_PLAN skipped:', {
      machineName,
      shiftStart,
      shiftEnd,
    });
    return null;
  }

  debugPlanning('GET_NEXT_SCHEDULED_PLAN START:', {
    machineName,
    currentTime,
    currentTimeISO: formatTime(currentTime || Date.now()),
    currentDate,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
  });

  const records = await getPlanningRecords(
    dispatch,
    buildPlanningWindowQuery({
      machineName,
      shiftStart,
      shiftEnd,
    }),
  );

  const notStartedPlans = filterPlansByMachine(
    filterNotStartedPlans(records),
    machineName,
  );

  debugPlanning('GET_NEXT_SCHEDULED_PLAN notStartedPlans:', notStartedPlans.map((plan) => ({
    planid: plan.planid,
    status: plan.status,
    scheduledstart: plan.scheduledstart,
    scheduledstartISO: formatTime(plan.scheduledstart),
  })));

  if (notStartedPlans.length) {
    const nextPlan = pickNextScheduledPlan(notStartedPlans, currentTime || Date.now());
    debugPlanning('GET_NEXT_SCHEDULED_PLAN picked from notStarted:', nextPlan);
    return nextPlan;
  }

  return null;
};

export const getScheduledPlansForWindow = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
  currentDate,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    debugPlanning('GET_SCHEDULED_PLANS_FOR_WINDOW skipped:', {
      machineName,
      shiftStart,
      shiftEnd,
    });
    return [];
  }

  debugPlanning('GET_SCHEDULED_PLANS_FOR_WINDOW START:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    currentDate,
  });

  const records = await getPlanningRecords(
    dispatch,
    buildWindowedScheduledPlansQuery({
      machineName,
      shiftStart,
      shiftEnd,
      currentDate,
    }),
  );

  return filterScheduledPlansForWindow({
    records,
    machineName,
    shiftStart,
    shiftEnd,
  });
};

export const getPlanningPlansForWindow = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
  inProgressPlanId = null,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    debugPlanning('GET_PLANNING_PLANS_FOR_WINDOW skipped:', {
      machineName,
      shiftStart,
      shiftEnd,
    });
    return {
      terminalPlans: [],
      scheduledPlans: [],
    };
  }

  debugPlanning('GET_PLANNING_PLANS_FOR_WINDOW START:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
    inProgressPlanId,
  });

  const records = await getPlanningRecords(
    dispatch,
    buildPlanningWindowQuery({
      machineName,
      shiftStart,
      shiftEnd,
      inProgressPlanId,
    }),
  );
  const rawRecords = getRecordsArray(records);
  const terminalPlans = filterTerminalPlansForWindow({
    records: rawRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });
  const scheduledPlans = filterScheduledPlansForWindow({
    records: rawRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });

  debugPlanning('GET_PLANNING_PLANS_FOR_WINDOW OUTPUT:', {
    terminalPlans,
    scheduledPlans,
  });

  return {
    terminalPlans,
    scheduledPlans,
  };
};

export const getLatestTerminalPlan = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    debugPlanning('GET_LATEST_TERMINAL_PLAN skipped:', {
      machineName,
      shiftStart,
      shiftEnd,
    });
    return null;
  }

  debugPlanning('GET_LATEST_TERMINAL_PLAN START:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
  });

  const terminalRecords = await getPlanningRecords(
    dispatch,
    buildTerminalPlansQuery({
      machineName,
      shiftStart,
      shiftEnd,
      sortquery: 'actualend==-1',
      pagesize: 5,
    }),
  );

  const filteredRecords = filterTerminalPlansForWindow({
    records: terminalRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });

  const latestPlan = pickLatestPlanningPlan(filteredRecords);

  debugPlanning('GET_LATEST_TERMINAL_PLAN OUTPUT:', latestPlan);

  return latestPlan;
};

export const getTerminalPlans = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    debugPlanning('GET_TERMINAL_PLANS skipped:', {
      machineName,
      shiftStart,
      shiftEnd,
    });
    return [];
  }

  debugPlanning('GET_TERMINAL_PLANS START:', {
    machineName,
    shiftStart,
    shiftStartISO: formatTime(shiftStart),
    shiftEnd,
    shiftEndISO: formatTime(shiftEnd),
  });

  const terminalRecords = await getPlanningRecords(
    dispatch,
    buildTerminalPlansQuery({
      machineName,
      shiftStart,
      shiftEnd,
    }),
  );

  const rawRecords = getRecordsArray(terminalRecords);

  debugPlanning('GET_TERMINAL_PLANS RAW RECORDS:', rawRecords.map((plan) => ({
    planid: plan.planid,
    status: plan.status,
    normalizedStatus: normalizePlanStatus(plan.status),
    terminal: isTerminalPlanStatus(plan.status),
    machinename: plan.machinename,
    actualstart: plan.actualstart,
    actualstartISO: formatTime(plan.actualstart),
    actualend: plan.actualend,
    actualendISO: formatTime(plan.actualend),
    machineExactMatch: plan.machinename === machineName,
    machineTrimmedMatch: `${plan.machinename || ''}`.trim()
      === `${machineName || ''}`.trim(),
    overlap:
      Number(plan.actualstart) < shiftEnd
      && Number(plan.actualend) > shiftStart,
  })));

  const filteredRecords = filterTerminalPlansForWindow({
    records: rawRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });

  logTerminalPlans({
    machineName,
    shiftStart,
    shiftEnd,
    rawRecords,
    filteredRecords,
  });

  debugPlanning('GET_TERMINAL_PLANS FINAL RETURN:', filteredRecords);

  return filteredRecords;
};

export const getInProgressPlan = async ({
  dispatch,
  machineName,
  planid,
}) => {
  if (!machineName || !planid) {
    debugPlanning('GET_IN_PROGRESS_PLAN skipped:', {
      machineName,
      planid,
    });
    return [];
  }

  const encodedMachineName = encodeURIComponent(machineName);
  const encodedPlanId = encodeURIComponent(planid);

  const query = `?query=planid==%22${encodedPlanId}%22%26%26machinename==%22${encodedMachineName}%22&sortquery=sortindex==1&pagenumber=1&pagesize=1`;

  debugPlanning('GET_IN_PROGRESS_PLAN START:', {
    machineName,
    planid,
    query,
  });

  const records = await getPlanningRecords(dispatch, query);
  const rawRecords = getRecordsArray(records);

  debugPlanning('GET_IN_PROGRESS_PLAN OUTPUT:', rawRecords);

  return rawRecords;
};
