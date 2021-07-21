const computedDaily = (time) => {
  let currentDate = new Date();
  const today = currentDate.toJSON().slice(0, 10).replace(/-/g, '');

  let obj = { aggregate: 'HOURLY', selection: 'DAILY' };

  obj["start"] = time ? time[0] : today;
  obj["end"] = time ? time[1] : today;

  return obj;
}

const computedWeekly = (time) => {
  let currentDate = new Date();
  const first = currentDate.getDate() - currentDate.getDay();
  const last = first + 6;
  const firstday = new Date(currentDate.setDate(first)).toJSON().slice(0, 10).replace(/-/g, '');
  const lastday = new Date(currentDate.setDate(last)).toJSON().slice(0, 10).replace(/-/g, '');

  let obj = { aggregate: 'DAILY', selection: 'WEEKLY' };

  obj["start"] = time ? time[0] : firstday;
  obj["end"] = time ? time[1] : lastday;

  return obj;
}

const computedMonthly = (time) => {
  let currentDate = new Date();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const firstDate = `${firstDay.getFullYear()}${("0" + (firstDay.getMonth() + 1)).slice(-2)}${("0" + firstDay.getDate()).slice(-2)}`;
  const lastDate = `${lastDay.getFullYear()}${("0" + (lastDay.getMonth() + 1)).slice(-2)}${("0" + lastDay.getDate()).slice(-2)}`;

  let obj = { aggregate: 'WEEKLY', selection: 'MONTHLY' };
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
/**
 * @param {string} timeType Provide string. ENUM ['date', 'week', 'month']
 * @param {array} dateRange Provide array with two values of date Eg: [20210101, 20210130] = [start date, last date].
 * @return {object} result will be object.
 */
export const calendar = (timeType, dateRange) => {
  let result = null;
  const type = timeType.toLowerCase().trim();
  let time = dateRange ? dateFormat(dateRange) : null;

  if (type === 'date') {
    result =  computedDaily(time);
  } else if (type === 'week') {
    result = computedWeekly(time);
  } else if (type === 'month') {
    result = computedMonthly(time);
  }

  return result;
}