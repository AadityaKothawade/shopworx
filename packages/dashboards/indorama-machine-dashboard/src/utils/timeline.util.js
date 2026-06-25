import {
  getFirstFiniteTimestamp,
} from './number.util';
import {
  getPlanEndTimestamp,
  getPlanStartTimestamp,
  normalizePlanStatus,
} from './planning.util';
import { getPlanningEtaTimestamp } from './production.util';

const buildPlanningEventTimeline = (completedPlans = null, state = {}, getters = {}) => {
  const now = state.currentTime || Date.now();
  const shiftStart = getters.businessDayStartTimestamp || getters.shiftStartTimestamp || now;
  const shiftEnd = shiftStart + 86400000;
  const currentPlan = state.inProgressData;
  const nextPlans = (Array.isArray(state.nextplandata)
    ? state.nextplandata
    : [state.nextplandata])
    .filter(Boolean);
  const currentStart = getPlanStartTimestamp(currentPlan);
  const currentEtaSeconds = getPlanningEtaTimestamp(currentPlan, state);
  const currentEnd = currentEtaSeconds > 0
    ? now + (currentEtaSeconds * 1000)
    : getFirstFiniteTimestamp(
      state.productionstatus?.eta,
      getPlanEndTimestamp(currentPlan),
    );
  const bars = [];
  const planSegments = [];
  const addEmptyPlanSegment = (start, end) => {
    if (end <= start) {
      return;
    }

    bars.push({
      partname: '',
      pStart: start,
      keystart: new Date(start),
      pEnd: end,
      duration: end - start,
      color: '',
      empty: true,
    });
  };
  const addPlanSegment = ({
    plan,
    start,
    end,
    color,
    actualStart = null,
    actualEnd = null,
  }) => {
    if (!start || !end) {
      return;
    }

    const clippedStart = Math.max(shiftStart, start);
    const clippedEnd = Math.min(shiftEnd, end);
    if (clippedEnd <= clippedStart) {
      return;
    }

    const partname = plan?.partname || '';
    const isEmpty = partname === '-';

    planSegments.push({
      partname: isEmpty ? '' : partname,
      pStart: clippedStart,
      keystart: new Date(clippedStart),
      pEnd: clippedEnd,
      duration: clippedEnd - clippedStart,
      color: isEmpty ? '' : color,
      empty: isEmpty,
      actualStart,
      actualEnd,
    });
  };

  let terminalPlanList = [];
  if (Array.isArray(completedPlans)) {
    terminalPlanList = completedPlans;
  } else if (completedPlans) {
    terminalPlanList = [completedPlans];
  }
  const terminalPlans = terminalPlanList
    .filter((plan) => {
      const status = normalizePlanStatus(plan?.status);
      return status === 'complete' || status === 'abort';
    })
    .sort((left, right) => getPlanStartTimestamp(left) - getPlanStartTimestamp(right));

  terminalPlans.forEach((completedPlan) => {
    const completedStatus = `${completedPlan?.status || ''}`.trim().toLowerCase();
    const completedColor = completedStatus.includes('abort') ? '#bf0025' : '#007bff';
    const completedStart = getPlanStartTimestamp(completedPlan);
    const completedEnd = getPlanEndTimestamp(completedPlan);

    console.log('TIMELINE completed plan start/end:', {
      partname: completedPlan?.partname || '',
      status: completedPlan?.status,
      actualstart: completedPlan?.actualstart,
      scheduledstart: completedPlan?.scheduledstart,
      actualend: completedPlan?.actualend,
      scheduledend: completedPlan?.scheduledend,
      completedStart,
      completedEnd,
    });

    addPlanSegment({
      plan: completedPlan,
      start: completedStart,
      end: completedEnd,
      color: completedColor,
      actualStart: completedStart,
      actualEnd: completedEnd,
    });
  });

  const scheduledPlans = nextPlans
    .filter((plan) => normalizePlanStatus(plan?.status).toLowerCase() === 'notstarted')
    .sort((left, right) => getPlanStartTimestamp(left) - getPlanStartTimestamp(right));
  console.log('nextPlans status check:', nextPlans.map((p) => ({
    status: p.status,
    normalized: normalizePlanStatus(p.status),
    start: new Date(getPlanStartTimestamp(p)),
    end: new Date(getPlanEndTimestamp(p)),
  })));

  const currentPlanEnd = currentPlan && currentEnd ? currentEnd : shiftStart;

  scheduledPlans.forEach((nextPlan, index) => {
    const scheduledStart = getFirstFiniteTimestamp(
      nextPlan.scheduledstart,
      getPlanStartTimestamp(nextPlan),
    );

    const scheduledEnd = getFirstFiniteTimestamp(
      nextPlan.scheduledend,
      getPlanEndTimestamp(nextPlan),
    );
    console.log('NEXT PLAN TIME CHECK***********************************************************:', {
      planid: nextPlan.planid,
      status: nextPlan.status,
      scheduledstartRaw: nextPlan.scheduledstart,
      scheduledendRaw: nextPlan.scheduledend,
      helperStart: getPlanStartTimestamp(nextPlan),
      helperEnd: getPlanEndTimestamp(nextPlan),
      scheduledStartDate: new Date(scheduledStart),
      scheduledEndDate: new Date(scheduledEnd),
    });
    const followingStart = getFirstFiniteTimestamp(
      getPlanStartTimestamp(scheduledPlans[index + 1]),
    );

    // Not started plan should begin only after current running plan ETA
    const nextStart = currentPlan
      ? Math.max(currentPlanEnd, scheduledStart || currentPlanEnd)
      : scheduledStart;

    const nextEnd = getFirstFiniteTimestamp(
      scheduledEnd,
      followingStart,
      shiftEnd,
    );

    if (!nextStart || !nextEnd || nextEnd <= nextStart) {
      return;
    }

    addPlanSegment({
      plan: nextPlan,
      start: nextStart,
      end: nextEnd,
      color: '#ffc107',
    });
  });

  if (currentPlan && currentStart && currentEnd) {
    addPlanSegment({
      plan: currentPlan,
      start: currentStart,
      end: currentEnd,
      color: '#038F33',
    });
  }

  planSegments
    .sort((left, right) => left.pStart - right.pStart)
    .forEach((segment) => {
      const previousEnd = bars.length ? bars[bars.length - 1].pEnd : shiftStart;
      const segmentStart = Math.max(segment.pStart, previousEnd);

      addEmptyPlanSegment(previousEnd, segmentStart);

      if (segment.pEnd > segmentStart) {
        bars.push({
          ...segment,
          pStart: segmentStart,
          keystart: new Date(segmentStart),
          duration: segment.pEnd - segmentStart,
        });
      }
    });

  addEmptyPlanSegment(bars.length ? bars[bars.length - 1].pEnd : shiftStart, shiftEnd);

  return bars;
};

export default buildPlanningEventTimeline;
