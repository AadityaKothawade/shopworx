import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import { formatDate } from '@shopworx/services/util/date.service';

const getTargetDate = (date, dayLength) => {
  const len = dayLength + 1;
  const tempDate = new Date(date);
  tempDate.setDate(tempDate.getDate() + len);
  const year = tempDate.getFullYear();
  const month = tempDate.getMonth() + 1 < 10 ? `0${tempDate.getMonth() + 1}` : tempDate.getMonth() + 1;
  const day = tempDate.getDate() < 10 ? `0${tempDate.getDate()}` : tempDate.getDate();
  return `${year}-${month}-${day}`;
};

const getDateStr = (startDate, endDate, dayLength) => {
  let str = startDate;
  for (let i = 0; ; i += 1) {
    const getDate = getTargetDate(startDate, dayLength);
    // eslint-disable-next-line no-param-reassign
    startDate = getDate;
    if (Number(getDate.replace(/-/g, '')) <= endDate) {
      str += `,${getDate}`;
    } else {
      break;
    }
  }
  return str.split(',');
};

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    currentShift: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedTheme: null,
    shifts: [],
    themes: [
      'light',
      'dark',
    ],
    reportData1: null,
    reportData2: null,
    reportData3: null,
    reportData4: null,
    reportData5: null,
    reportData6: null,
    reportData7: null,
  },
  mutations: {
    setLoading: set('loading'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setSelectedTheme: set('selectedTheme'),
    setShifts: set('shifts'),
    setReportData1: set('reportData1'),
    setReportData2: set('reportData2'),
    setReportData3: set('reportData3'),
    setReportData4: set('reportData4'),
    setReportData5: set('reportData5'),
    setReportData6: set('reportData6'),
    setReportData7: set('reportData7'),
  },
  actions: {
    getShifts: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'businesshours',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setShifts', records);
        return true;
      }
      return false;
    },

    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },

    getBusinessTime: async ({ commit, dispatch }) => {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },

    getReportData: async ({ dispatch }) => {
      await Promise.all([
        dispatch('fetchReport1'),
        dispatch('fetchReport2'),
        dispatch('fetchReport3'),
        dispatch('fetchReport4'),
        dispatch('fetchReport5'),
        dispatch('fetchReport6'),
        dispatch('fetchReport7'),
      ]);
    },

    fetchReport1: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        start: currentDate,
        end: currentDate,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard1',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        commit('setReportData1', reportData);
      }
    },

    fetchReport2: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      let endDate = currentDate.toString();
      const year = endDate.substring(0, 4);
      const month = endDate.substring(6, 4);
      const day = endDate.substring(8, 6);
      const startTimestamp = new Date(year, Number(month) - 1, day, 0, 0)
        .getTime() - (1000 * 3600 * 24);
      endDate = formatDate(startTimestamp, 'yyyy-MM-dd');
      endDate = endDate.replace(/-/g, '');
      const payload = {
        siteid: activeSite,
        end: Number(endDate),
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard2',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        commit('setReportData2', reportData);
      }
    },

    fetchReport3: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      const endDate = currentDate.toString();
      const year = endDate.substring(0, 4);
      const month = endDate.substring(6, 4);
      const day = endDate.substring(8, 6);
      const startTimestamp = new Date(year, Number(month) - 1, day, 0, 0)
        .getTime() - (1000 * 3600 * 24 * 30);
      const startDate = formatDate(startTimestamp, 'yyyy-MM-dd');
      const start = startDate.replace(/-/g, '');
      const payload = {
        siteid: activeSite,
        start: Number(start),
        end: currentDate,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard3',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        const daylist = getDateStr(startDate, endDate, 0);
        const { taskdayprogress } = reportData;
        const taskdayprogresscopy = [...taskdayprogress];
        if (taskdayprogress.length > 0) {
          daylist.forEach((plandate, k) => {
            taskdayprogresscopy[k] = {
              plandate,
              value: null,
            };
          });
          taskdayprogresscopy.forEach((item) => {
            const task = taskdayprogress.find((taskday) => taskday.plandate === Number(item.plandate.replace(/-/g, '')));
            if (task) {
              // eslint-disable-next-line
              item.value = task.value;
            }
          });
          commit('setReportData3', taskdayprogresscopy);
        } else {
          commit('setReportData3', []);
        }
      }
    },

    fetchReport4: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const payload = {
        siteid: activeSite,
        start: Number(`${year}0101`),
        end: currentDate,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard4',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        const monthlist = [];
        for (let i = 1; i <= 12; i += 1) {
          monthlist.push(`${year}-${i < 10 ? `0${i}` : i}`);
        }
        const { taskmonthprogress } = reportData;
        const taskmonthprogresscopy = [...taskmonthprogress];
        if (taskmonthprogress.length > 0) {
          monthlist.forEach((month, k) => {
            taskmonthprogresscopy[k] = {
              month,
              value: null,
            };
          });
          taskmonthprogress.forEach((item) => {
            taskmonthprogresscopy[item.month - 1].value = item.value;
          });
          commit('setReportData4', taskmonthprogresscopy);
        } else {
          commit('setReportData4', []);
        }
      }
    },

    fetchReport5: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate, currentShift } = state;
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        dateVal: currentDate,
        shiftVal: currentShift,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        commit('setReportData5', reportData);
      }
    },

    fetchReport6: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      const endDate = currentDate.toString();
      const year = endDate.substring(0, 4);
      const month = endDate.substring(6, 4);
      const day = endDate.substring(8, 6);
      const startTimestamp = new Date(year, Number(month) - 1, day, 0, 0)
        .getTime() - (1000 * 3600 * 24 * 30);
      const startDate = formatDate(startTimestamp, 'yyyy-MM-dd');
      const start = startDate.replace(/-/g, '');
      const payload = {
        siteid: activeSite,
        start: Number(start),
        end: currentDate,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard6',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        const daylist = getDateStr(startDate, endDate, 0);
        const { repair } = reportData;
        const repaircopy = [...repair];
        if (repair.length > 0) {
          daylist.forEach((date, k) => {
            repaircopy[k] = {
              date,
              value: null,
            };
          });
          repaircopy.forEach((item) => {
            // eslint-disable-next-line max-len
            const task = repair.find((taskday) => taskday.date === Number(item.date.replace(/-/g, '')));
            if (task) {
              // eslint-disable-next-line
              item.value = task.value;
            }
          });
          commit('setReportData6', repaircopy);
        } else {
          commit('setReportData6', []);
        }
      }
    },

    fetchReport7: async ({
      state, commit, dispatch, rootState,
    }) => {
      const { currentDate } = state;
      const { activeSite } = rootState.user;
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const payload = {
        siteid: activeSite,
        start: Number(`${year}0101`),
        end: currentDate,
      };
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'maintenancedashboard7',
          payload,
        },
        { root: true },
      );
      if (data) {
        const reportData = JSON.parse(data);
        const monthlist = [];
        for (let i = 1; i <= 12; i += 1) {
          monthlist.push(`${year}-${i < 10 ? `0${i}` : i}`);
        }
        const { repair } = reportData;
        const repaircopy = [...repair];
        if (repair.length > 0) {
          monthlist.forEach((month, k) => {
            repaircopy[k] = {
              month,
              value: null,
            };
          });
          repair.forEach((item) => {
            repaircopy[item.month - 1].value = item.value;
          });
          commit('setReportData7', repaircopy);
        } else {
          commit('setReportData7', []);
        }
      }
    },
  },
  getters: {
    shiftStartTime: ({ shifts, currentShift, currentDate }) => {
      const shift = shifts.find((s) => s.shift === currentShift);
      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    hourStartTime: ({ displayHour, currentDate }) => {
      const [start] = displayHour.split('-');
      const [hr, min] = start.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },
  },
});
