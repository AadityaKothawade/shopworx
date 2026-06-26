import {
  getPlanEndTimestamp,
  getPlanStartTimestamp,
  normalizePlanStatus,
  pickLatestPlanningPlan,
  pickNextScheduledPlan,
} from '../utils/planning.util';

const getRecordsArray = (records) => (
  Array.isArray(records) ? records : records?.results || []
);

const getPlanningRecords = (dispatch, query) => dispatch(
  'element/getRecords',
  {
    elementName: 'planning',
    query,
  },
  { root: true },
);

const filterNotStartedPlans = (records) => getRecordsArray(records)
  .filter((plan) => normalizePlanStatus(plan?.status) === 'notstarted');

const filterNonTerminalPlans = (records) => getRecordsArray(records)
  .filter((plan) => !['complete', 'abort'].includes(normalizePlanStatus(plan?.status)));

export const getNextScheduledPlan = async ({
  dispatch,
  machineName,
  currentTime,
}) => {
  if (!machineName) {
    return null;
  }

  const encodedMachineName = encodeURIComponent(machineName);

  const records = await getPlanningRecords(
    dispatch,
    `?query=machinename==%22${encodedMachineName}%22%26%26status==%22notStarted%22&sortquery=scheduledstart==1&pagenumber=1&pagesize=100`,
  );

  const notStartedPlans = filterNotStartedPlans(records);

  if (notStartedPlans.length) {
    return pickNextScheduledPlan(notStartedPlans, currentTime || Date.now());
  }

  const machinePlanningRecords = await getPlanningRecords(
    dispatch,
    `?query=machinename==%22${encodedMachineName}%22&sortquery=scheduledstart==1&pagenumber=1&pagesize=100`,
  );

  return pickNextScheduledPlan(
    filterNotStartedPlans(machinePlanningRecords),
    currentTime || Date.now(),
  );
};

export const getScheduledPlansForWindow = async ({
  dispatch,
  machineName,
  shiftStart,
  shiftEnd,
}) => {
  if (!machineName || shiftStart == null || shiftEnd == null) {
    return [];
  }

  const encodedMachineName = encodeURIComponent(machineName);

  const records = await getPlanningRecords(
    dispatch,
    `?query=machinename==%22${encodedMachineName}%22&sortquery=scheduledstart==1&pagenumber=1&pagesize=100`,
  );

  return filterNonTerminalPlans(records)
    .filter((plan) => {
      const scheduledStart = getPlanStartTimestamp(plan);
      const scheduledEnd = getPlanEndTimestamp(plan) || scheduledStart;

      return Number.isFinite(scheduledStart)
        && scheduledStart < shiftEnd
        && scheduledEnd >= shiftStart;
    });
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

  const encodedMachineName = encodeURIComponent(machineName);

  const terminalRecords = await getPlanningRecords(
    dispatch,
    `?query=(status==%22complete%22%7C%7Cstatus==%22abort%22)%26%26machinename==%22${encodedMachineName}%22%26%26actualstart%3C${shiftEnd}%26%26actualend%3E${shiftStart}&sortquery=actualend==-1&pagenumber=1&pagesize=5`,
  );

  return pickLatestPlanningPlan(getRecordsArray(terminalRecords));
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

  const encodedMachineName = encodeURIComponent(machineName);

  const terminalRecords = await getPlanningRecords(
    dispatch,
    `?query=(status==%22complete%22%7C%7Cstatus==%22abort%22)%26%26machinename==%22${encodedMachineName}%22%26%26actualstart%3C${shiftEnd}%26%26actualend%3E${shiftStart}&sortquery=actualstart==1&pagenumber=1&pagesize=100`,
  );

  return getRecordsArray(terminalRecords);
};

export const getInProgressPlan = async ({
  dispatch,
  machineName,
  planid,
}) => {
  if (!machineName || !planid) {
    return [];
  }

  const encodedMachineName = encodeURIComponent(machineName);
  const encodedPlanId = encodeURIComponent(planid);

  const records = await getPlanningRecords(
    dispatch,
    `?query=planid==%22${encodedPlanId}%22%26%26machinename==%22${encodedMachineName}%22%26%26status==%22inProgress%22&sortquery=sortindex==1&pagenumber=1&pagesize=1`,
  );

  return getRecordsArray(records);
};
