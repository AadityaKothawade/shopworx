import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
// import ReportData from './dummy-data/dummydata.json';

export default ({
  namespaced: true,
  state: {
    loading: false,
    lines: [],
    currentTime: null,
    currentShift: null,
    currentDate: null,
    selectedLine: [],
    shifts: [],
    productionDetails: [],
    selectedTheme: null,
    linesData: null,
  },
  mutations: {
    setLoading: set('loading'),
    setLines: set('lines'),
    setSelectedLine: set('selectedLine'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setProductionDetails: set('productionDetails'),
    setSelectedTheme: set('selectedTheme'),
    setLinesData: set('linesData'),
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
    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records && records.length) {
        let lines = records.sort((a, b) => a.linenumber - b.linenumber).map((s) => s.linename);
        lines = [...new Set(lines)];
        const selectedLine = [];
        selectedLine.push(lines[0]);
        selectedLine.push(lines[1]);
        commit('setSelectedLine', selectedLine);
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
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },

    getReportData: async ({
      state,
      commit,
      dispatch,
      rootState,
    }) => {
      const {
        currentDate,
        currentShift,
        selectedLine,
      } = state;
      if (selectedLine && selectedLine.length) {
        const { activeSite } = rootState.user;
        const payload = {
          siteid: activeSite,
          start: currentDate, // 20221110 ,
          end: currentDate, // 20221110 ,
          shiftVal: currentShift,
          lineVal: `{${selectedLine.join()}}`,
        };
        let data = await dispatch(
          'report/executeReport',
          {
            reportName: 'tacoproductiondashboard',
            payload,
          },
          { root: true },
        );
        if (data) {
          data = JSON.parse(data);
          commit('setLinesData', data);
        }
      }
    },
  },
});
