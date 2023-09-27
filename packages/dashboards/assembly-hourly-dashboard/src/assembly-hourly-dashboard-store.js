import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    lines: [],
    currentTime: null,
    currentShift: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedLine: null,
    shifts: [],
    productionDetails: [],
    operators: [],
    selectedOperator: '-',
    selectedTheme: null,
  },
  mutations: {
    setLoading: set('loading'),
    setLines: set('lines'),
    setSelectedLine: set('selectedLine'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setProductionDetails: set('productionDetails'),
    setOperators: set('operators'),
    setSelectedOperator: set('selectedOperator'),
    setSelectedTheme: set('selectedTheme'),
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
    getOperators: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'operator' },
        { root: true },
      );
      if (records && records.length) {
        const operators = records.map((op) => op.operatorname);
        commit('setOperators', operators);
      }
      return false;
    },
    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records && records.length) {
        let lines = records.map((s) => s.linename);
        lines = [...new Set(lines)];
        commit('setLines', lines);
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

    getAvailableTime: async ({ state, getters }) => {
      const { currentTime } = state;
      const now = currentTime;
      const { shiftStartTime } = getters;
      const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
      if (data) {
        return now - shiftStartTime - data.results;
      }
      return now - shiftStartTime;
    },

    getReportData: async ({
      commit, dispatch, rootState,
    }) => {
      // const {
      //   // currentDate,
      //   // currentShift,
      // } = state;
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        dateVal: 20230927, // currentDate, // 20221110 ,
        shiftVal: 'ShiftA', // currentShift,
        lineFilter: 'Cell-2', // lineName,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'assemblyhourlydashboard',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        commit('setProductionDetails', data.reportData);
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
  },
});
