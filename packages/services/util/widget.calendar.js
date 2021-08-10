const HOURLY_DIFF_MIN = 0;
const DAILY_DIFF_MAX = 21;
const HOURLY_DIFF_MAX = 1;
const WEEKLY_DIFF_MAX = 60;
const SHIFTWISE_DIFF_MAX = 3;
const WEEKLY_DIFF_MIN = DAILY_DIFF_MAX;
const DAILY_DIFF_MIN = SHIFTWISE_DIFF_MAX;
const SHIFTWISE_DIFF_MIN = HOURLY_DIFF_MAX;

const computedHourly = (time) => {
  let currentDate = new Date();
  const today = currentDate.toJSON().slice(0, 10).replace(/-/g, '');

  let obj = { aggregate: 'HOURLY' };

  obj["start"] = time ? time[0] : today;
  obj["end"] = time ? time[1] : today;

  return obj;
}

const computedShiftwise = (time) => {
  let currentDate = new Date();
  const first = currentDate.getDate() - currentDate.getDay();
  const last = first + 6;
  const firstday = new Date(currentDate.setDate(first)).toJSON().slice(0, 10).replace(/-/g, '');
  const lastday = new Date(currentDate.setDate(last)).toJSON().slice(0, 10).replace(/-/g, '');

  let obj = { aggregate: 'SHIFTWISE' };

  obj["start"] = time ? time[0] : firstday;
  obj["end"] = time ? time[1] : lastday;

  return obj;
}

const computedDaily = (time) => {
  let currentDate = new Date();
  const first = currentDate.getDate() - currentDate.getDay();
  const last = first + 6;
  const firstday = new Date(currentDate.setDate(first)).toJSON().slice(0, 10).replace(/-/g, '');
  const lastday = new Date(currentDate.setDate(last)).toJSON().slice(0, 10).replace(/-/g, '');

  let obj = { aggregate: 'DAILY' };

  obj["start"] = time ? time[0] : firstday;
  obj["end"] = time ? time[1] : lastday;

  return obj;
}

const computedWeekly = (time) => {
  let currentDate = new Date();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const firstDate = `${firstDay.getFullYear()}${("0" + (firstDay.getMonth() + 1)).slice(-2)}${("0" + firstDay.getDate()).slice(-2)}`;
  const lastDate = `${lastDay.getFullYear()}${("0" + (lastDay.getMonth() + 1)).slice(-2)}${("0" + lastDay.getDate()).slice(-2)}`;

  let obj = { aggregate: 'WEEKLY' };
  obj["start"] = time ? time[0] : firstDate;
  obj["end"] = time ? time[1] : lastDate;

  return obj;
}

const computedMonthly = (time) => {
  let currentDate = new Date();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const firstDate = `${firstDay.getFullYear()}${("0" + (firstDay.getMonth() + 1)).slice(-2)}${("0" + firstDay.getDate()).slice(-2)}`;
  const lastDate = `${lastDay.getFullYear()}${("0" + (lastDay.getMonth() + 1)).slice(-2)}${("0" + lastDay.getDate()).slice(-2)}`;

  let obj = { aggregate: 'MONTHLY' };
  obj["start"] = time ? time[0] : firstDate;
  obj["end"] = time ? time[1] : lastDate;

  return obj;
}

const dateFormat = (dateRange) => {
  let firstDate = new Date(dateRange[0]);
  let lastDate = new Date(dateRange[1]);
  let firstDay = `${firstDate.getFullYear()}${("0" + (firstDate.getMonth() + 1)).slice(-2)}${("0" + firstDate.getDate()).slice(-2)}`;
  let lastDay = `${lastDate.getFullYear()}${("0" + (lastDate.getMonth() + 1)).slice(-2)}${("0" + lastDate.getDate()).slice(-2)}`;
  
  return [firstDay, lastDay];
}

const getDifference = (dateRange) => {
  let firstDate = new Date(dateRange[0]);
  let lastDate = new Date(dateRange[1]);
  var diffInTime = lastDate.getTime() - firstDate.getTime();
  return diffInTime / (1000 * 3600 * 24);
}

/**
 * @param {array} dateRange Provide array with two values of date Eg: [20210101, 20210130] = [start date, last date].
 * @return {object} result will be object.
 */
export const calendar = (dateRange) => {
  let result = null;
  let time = dateRange ? dateFormat(dateRange) : null;
  let diff = getDifference(dateRange);

  if (diff >= HOURLY_DIFF_MIN && diff < HOURLY_DIFF_MAX) {
    result = computedHourly(time);
  } else if (diff >= SHIFTWISE_DIFF_MIN && diff < SHIFTWISE_DIFF_MAX) {
    result = computedShiftwise(time);
  } else if (diff > DAILY_DIFF_MIN && diff <= DAILY_DIFF_MAX) {
    result = computedDaily(time);
  } else if (diff > WEEKLY_DIFF_MIN && diff <= WEEKLY_DIFF_MAX) {
    result = computedWeekly(time);
  } else {
    result = computedMonthly(time);
  }

  return result;
}