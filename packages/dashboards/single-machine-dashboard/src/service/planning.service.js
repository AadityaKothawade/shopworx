import {
  getPlanScheduledStartTimestamp,
  isTerminalPlanStatus,
  pickLatestPlanningPlan,
} from '../utils/planning.util';

const getPlanningRecords = async (dispatch, query) => {
  const records = await dispatch(
    'element/getRecords',
    {
      elementName: 'planning',
      query,
    },
    { root: true },
  );

  return records;
};

const filterNonTerminalPlans = (records) => records
  .filter((plan) => !isTerminalPlanStatus(plan?.status));

const matchesPlanningMachine = (plan, machineName) => {
  const selectedMachineName = `${machineName || ''}`.trim();

  return `${plan?.machinename || ''}`.trim() === selectedMachineName
    || `${plan?.linename || ''}`.trim() === selectedMachineName
    || (Array.isArray(plan?.machinedetails) && plan.machinedetails.some((detail) => (
      `${detail?.machinename || ''}`.trim() === selectedMachineName
    )));
};

const filterPlansByMachine = (records, machineName) => records
  .filter((plan) => matchesPlanningMachine(plan, machineName));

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

  const filteredPlans = nonTerminalPlans
    .filter((plan) => {
      const scheduledStart = getPlanScheduledStartTimestamp(plan);
      const scheduledEnd = plan?.scheduledend || plan?.actualend || scheduledStart;
      const result = Number.isFinite(scheduledStart)
        && scheduledStart < shiftEnd
        && scheduledEnd >= shiftStart;
      return result;
    });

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

  return result;
};

const filterTerminalPlansForWindow = ({
  records,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  const filteredRecords = records
    .filter((plan) => matchesPlanningMachine(plan, machineName))
    .filter((plan) => hasTerminalPlanWindowOverlap(plan, shiftStart, shiftEnd));

  return filteredRecords;
};

const buildPlanningWindowQuery = ({
  shiftStart,
  shiftEnd,
}) => {
  const completedOrAbortedPlans = `(actualstart<${shiftEnd}%26%26actualend>${shiftStart})`;
  const inProgressPlans = `(status=="inProgress"%26%26actualstart<${shiftEnd})`;
  const notStartedPlans = `(status=="notStarted"%26%26scheduledstart>${shiftStart}%26%26scheduledstart<${shiftEnd})`;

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

  return query;
};

const buildWindowedScheduledPlansQuery = ({
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  const query = buildPlanningWindowQuery({
    machineName,
    shiftStart,
    shiftEnd,
  });

  return query;
};

export const getScheduledPlansForWindow = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
  currentDate,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    return [];
  }

  const records = await getPlanningRecords(
    dispatch,
    buildWindowedScheduledPlansQuery({
      machineName,
      shiftStart,
      shiftEnd,
      currentDate,
    }),
  );
  const rawRecords = Array.isArray(records) ? records : records?.results || [];

  return filterScheduledPlansForWindow({
    records: rawRecords,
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
    return {
      terminalPlans: [],
      scheduledPlans: [],
    };
  }
  const records = await getPlanningRecords(
    dispatch,
    buildPlanningWindowQuery({
      machineName,
      shiftStart,
      shiftEnd,
      inProgressPlanId,
    }),
  );
  const rawRecords = Array.isArray(records) ? records : records?.results || [];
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
    return null;
  }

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
  const rawRecords = Array.isArray(terminalRecords)
    ? terminalRecords
    : terminalRecords?.results || [];

  const filteredRecords = filterTerminalPlansForWindow({
    records: rawRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });

  const latestPlan = pickLatestPlanningPlan(filteredRecords);

  return latestPlan;
};

export const getTerminalPlans = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    return [];
  }

  const terminalRecords = await getPlanningRecords(
    dispatch,
    buildTerminalPlansQuery({
      machineName,
      shiftStart,
      shiftEnd,
    }),
  );

  const rawRecords = Array.isArray(terminalRecords)
    ? terminalRecords
    : terminalRecords?.results || [];

  const filteredRecords = filterTerminalPlansForWindow({
    records: rawRecords,
    machineName,
    shiftStart,
    shiftEnd,
  });

  return filteredRecords;
};

export const getInProgressPlan = async ({
  dispatch,
  machineName,
  lineName,
  planid,
  isLineDashboard = false,
}) => {
  const queryMachineName = isLineDashboard ? lineName : machineName;

  console.log('getInProgressPlan inputs', {
    machineName,
    lineName,
    queryMachineName,
    planid,
    isLineDashboard,
  });

  if (!queryMachineName || !planid) {
    console.log('getInProgressPlan skipped', {
      queryMachineName,
      planid,
    });
    return [];
  }

  const encodedMachineName = encodeURIComponent(queryMachineName);
  const encodedPlanId = encodeURIComponent(planid);
  const machineQueryKey = isLineDashboard ? 'linename' : 'machinename';

  const query = `?query=planid==%22${encodedPlanId}%22%26%26${machineQueryKey}==%22${encodedMachineName}%22&sortquery=sortindex==1&pagenumber=1&pagesize=1`;

  console.log('getInProgressPlan query', query);

  const records = await getPlanningRecords(dispatch, query);
  const rawRecords = Array.isArray(records) ? records : records?.results || [];

  if (!isLineDashboard) {
    return rawRecords;
  }

  return rawRecords.map((record) => {
    const machineDetails = Array.isArray(record.machinedetails)
      ? record.machinedetails
      : [];
    const machineDetail = machineDetails.find((detail) => (
      `${detail?.machinename || ''}`.trim() === `${machineName || ''}`.trim()
    )) || machineDetails.find((detail) => (
      `${detail?.linename || ''}`.trim() === `${lineName || ''}`.trim()
    ));
    console.log(machineDetail);
    return {
      ...record,
      stdcycletime: machineDetail?.stdcycletime,
    };
  });
};
