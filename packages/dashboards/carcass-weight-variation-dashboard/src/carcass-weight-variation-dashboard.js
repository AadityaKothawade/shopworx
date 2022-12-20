import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
// import { formatDate } from '@shopworx/services/util/date.service';

export default {
  namespaced: true,
  state: {
    loading: false,
    calendarFocus: '',
    today: new Date().toISOString().substr(0, 10),
    currentTime: null,
    currentShift: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    error: false,
    shifts: [],
    cells: [],
    cell: '',
    parts: [],
    part: '',
    fetchCarcassPlans: [],
    carcassPlans: [],
    machines: [],
    time: [],
    reportData: [],
    minWeightData: [],
    maxWeightData: [],
    avgWeightData: [],
    actualWeightData: [],
    planCount: 0,
    carcassReport: null,
    selectedPlan: null,
    lastRefreshedAt: null,
    selectedTheme: null,
    themes: ['light', 'dark'],
  },
  mutations: {
    setLoading: set('loading'),
    setCurrentTime: set('currentTime'),
    setCalendarFocus: set('calendarFocus'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setError: set('error'),
    setCells: set('cells'),
    setCell: set('cell'),
    setParts: set('parts'),
    setPart: set('part'),
    setMachine: set('machine'),
    setMachines: set('machines'),
    settime: set('time'),
    setreportData: set('reportData'),
    setminWeightData: set('minWeightData'),
    setmaxWeightData: set('maxWeightData'),
    setavgWeightData: set('avgWeightData'),
    setactualWeightData: set('actualWeightData'),
    setCarcassPlans: set('carcassPlans'),
    setCarcassReport: set('carcassReport'),
    setPlanCount: set('planCount'),
    setSelectedLine: set('SelectedLine'),
    setSelectedPlan: set('selectedPlan'),
    setSelectedTheme: set('selectedTheme'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    fetchShifts: async ({ commit, dispatch }) => {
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

    fetchCells: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cell',
        },
        { root: true },
      );
      if (records && records.length) {
        const cells = sortArray(records, 'cellname').map((r) => r.cellname);
        commit('setCells', cells);
        return true;
      }
      return false;
    },

    fetchPart: async ({ commit, dispatch }) => {
      const assetid = 6;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'part',
          query: `?query=assetid==${assetid}'`,
        },
        { root: true },
      );
      if (records && records.length) {
        const parts = sortArray(records, 'partnumber').map((r) => r.partnumber);
        commit('setParts', parts);
        return true;
      }
      return false;
    },
    /* eslint-disable no-param-reassign */
    fetchCarcassPlans: async ({
      commit, dispatch, getters, rootState,
    }) => {
      commit('setLoading', true);
      commit('setError', false);
      const {
        calendar: {
          businessTime: { date },
        },
      } = rootState;
      const today = `${date.substring(0, 4)}-${date.substring(
        4,
        6,
      )}-${date.substring(6, 8)}`;
      const [min, max] = getters.getDateRange([today, today]);
      // TODO: Auto populate asset id
      const assetid = 6;
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'planning',
          query: `?query=scheduledstart<${max}%26%26scheduledstart>${min}%26%26assetid==${assetid}%26%26(status=='notStarted'%7C%7Cstatus=='inProgress')%26sortquery=scheduledstart==1`,
        },
        { root: true },
      );
      if (data && data.results) {
        data.results.map(async (plan) => {
          if (plan.actualquantity && plan.actualstart) {
            const duration = (plan.plannedquantity - plan.actualquantity) * plan.stdcycletime
            * 60000;
            const actendtime = await HourService.getPlanEndTime(
              new Date().getTime(),
              duration,
            );
            plan.actualend = actendtime.data.results;
          }
        });
        commit(
          'setCarcassPlans',
          data.results.sort((a, b) => a.sortindex - b.sortindex),
        );
        commit('setPlanCount', data.totalCount);
        commit('setError', false);
        commit(
          'setLastRefreshedAt',
          new Date().toLocaleTimeString('en-GB', { hour12: true }),
        );
      } else {
        commit('setCarcassPlans', []);
        commit('setPlanCount', 0);
        commit('setError', true);
      }
      commit('setLoading', false);
    },

    /* eslint-disable no-param-reassign */
    fetchLastCycle: async ({ dispatch }) => {
      const assetid = 6;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=assetid==${assetid}'`,
        },
        { root: true },
      );
      if (records) {
        return records;
      }
      return null;
    },

    fetchMachinePlans: async (
      { dispatch },
      { machinename, status = 'inProgress' },
    ) => {
      const year = new Date().getFullYear();
      const month = new Date().getMonth();
      const day = new Date().getDate();
      const today = new Date(year, month, day).getTime();
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=machinename=='${machinename}'%26%26status=='${status}'%26%26actualstart>${today}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },
    fetchMachines: async ({ dispatch }, { partnumber }) => {
      const assetid = 6;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=assetid==${assetid}%26%26partnumber=='${partnumber}'`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },

    fetchCarcassReport: async ({ commit, dispatch, rootState }, payload) => {
      // const { currentDate } = state;
      const { activeSite } = rootState.user;
      const date = new Date();
      const day = date.getDate();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const endDate = `${year}${month}${day}`;
      const endDateNo = Number(endDate);
      const startDate = endDateNo;
      let payloadwithSiteid;
      if (payload?.start && payload?.end) {
        payloadwithSiteid = {
          siteid: activeSite,
          start: Number(payload?.start.replaceAll('-', '')),
          end: Number(payload?.end.replaceAll('-', '')),
        };
      } else {
        payloadwithSiteid = {
          siteid: activeSite,
          start: startDate,
          end: endDateNo,
        };
      }

      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'carcass',
          payload: payloadwithSiteid,
        },
        { root: true },
      );
      if (data) {
        const { reportData } = JSON.parse(data);
        const time = [];
        const minWeightData = [];
        const maxWeightData = [];
        const avgWeightData = [];
        const actualWeightData = [];
        reportData.forEach((plan) => {
          time.push(plan.createdTimestamp);
        });
        // debugger;
        const uniqueTime = [...new Set(time)];
        uniqueTime.forEach((t) => {
          reportData.forEach((plan) => {
            if (plan.createdTimestamp === t) {
              minWeightData.push(plan.min);
              maxWeightData.push(plan.max);
              avgWeightData.push(plan.avg);
              actualWeightData.push(plan.actual);
            } else {
              minWeightData.push(0);
              maxWeightData.push(0);
              avgWeightData.push(0);
              actualWeightData.push(0);
            }
          });
        });
        commit('setreportData', reportData);
        commit('settime', time);
        commit('setminWeightData', minWeightData);
        commit('setmaxWeightData', maxWeightData);
        commit('setavgWeightData', avgWeightData);
        commit('setactualWeightData', actualWeightData);
      }
    },

    /* eslint-disable no-param-reassign */
    filterReportData: async ({ state, commit }, partnumber) => {
      const reportData = state.reportData.filter((m) => m.partnumber === partnumber);
      const time = [];
      const minWeightData = [];
      const maxWeightData = [];
      const avgWeightData = [];
      const actualWeightData = [];
      reportData.forEach((plan) => {
        time.push(plan.createdTimestamp);
      });
      // debugger;
      const uniqueTime = [...new Set(time)];
      uniqueTime.forEach((t) => {
        reportData.forEach((plan) => {
          if (plan.createdTimestamp === t) {
            minWeightData.push(plan.min);
            maxWeightData.push(plan.max);
            avgWeightData.push(plan.avg);
            actualWeightData.push(plan.actual);
          } else {
            minWeightData.push(0);
            maxWeightData.push(0);
            avgWeightData.push(0);
            actualWeightData.push(0);
          }
        });
      });
      commit('settime', time);
      commit('setminWeightData', minWeightData);
      commit('setmaxWeightData', maxWeightData);
      commit('setavgWeightData', avgWeightData);
      commit('setactualWeightData', actualWeightData);
      return false;
    },

    fetchPlan: async ({ commit, dispatch }, planId) => {
      commit('setSelectedPlan', null);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=='${planId}'`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSelectedPlan', records[0]);
        return true;
      }
      commit('setSelectedPlan', null);
      return false;
    },

    updatePlan: async ({ dispatch, state, commit }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'planning',
          id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        const { selectedPlan } = state;
        commit('setSelectedPlan', {
          ...selectedPlan,
          ...payload,
        });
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
  },
  getters: {
    getDateRange:
    ({ shifts }) => ([start, end]) => {
      const [shift] = shifts.sort((a, b) => a.sortindex - b.sortindex);
      const [hr, min] = shift.starttime.split(':');
      const [sYear, sMonth, sDay] = start.split('-');
      const [eYear, eMonth, eDay] = end.split('-');
      const oneDayInMs = 86400000;
      return [
        new Date(
          sYear,
          sMonth - 1,
          sDay,
          parseInt(hr, 10),
          parseInt(min, 10),
          0,
        ).getTime(),
        new Date(
          eYear,
          eMonth - 1,
          eDay,
          parseInt(hr, 10),
          parseInt(min, 10),
          0,
        ).getTime() + oneDayInMs,
      ];
    },
    shiftStartTime: ({ shifts, currentShift, currentDate }) => {
      const shift = shifts.find((s) => s.shift === currentShift);
      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(
        year,
        month - 1,
        day,
        parseInt(hr, 10),
        parseInt(min, 10),
        0,
      ).getTime();
    },

    hourStartTime: ({ displayHour, currentDate }) => {
      const [start] = displayHour.split('-');
      const [hr, min] = start.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(
        year,
        month - 1,
        day,
        parseInt(hr, 10),
        parseInt(min, 10),
        0,
      ).getTime();
    },

    // getdate: () => {
    //   const date = new Date();
    // },
  },
};
