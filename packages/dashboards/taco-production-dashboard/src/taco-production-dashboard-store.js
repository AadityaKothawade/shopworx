/* eslint-disable no-restricted-syntax */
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
    summaryData: null,
    defaultCycletime: 1650,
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
    setSummaryData: set('summaryData'),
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
        const sortedShift = records.sort((a, b) => a.sortindex - b.sortindex);
        commit('setShifts', sortedShift);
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
      // commit,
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
          // get nonworkingtime
          // get shift start time
          dispatch('processData', data);
          // commit('setLinesData', data);
        }
      }
    },

    getStartTime: ({ state }, shiftName) => {
      const { shifts, currentDate } = state;
      const shift = shifts.find((s) => s.shift === shiftName);
      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    getAvailableTime: async ({ state }, startTime) => {
      const { currentTime } = state;
      const now = currentTime;
      const { data } = await HourService.getNonWorkingTime(startTime, now);
      if (data) {
        return now - startTime - data.results;
      }
      return now - startTime;
    },
    processData: async ({
      state,
      commit,
      dispatch,
    }, reportData) => {
      const {
        currentShift,
        shifts,
        defaultCycletime,
      } = state;
      const currentShiftStart = await dispatch('getStartTime', currentShift);
      const dayStart = await dispatch('getStartTime', shifts[0].name);
      let shiftAvailableTime = await dispatch('getAvailableTime', currentShiftStart);
      shiftAvailableTime /= 1000;
      let dayAvailableTime = await dispatch('getAvailableTime', dayStart);
      dayAvailableTime /= 1000;
      const pdiRow = reportData['Total PDI'];
      delete reportData['Total PDI'];
      for (const mac of Object.keys(reportData)) {
        for (const line of Object.keys(reportData[mac])) {
          reportData[mac][line].target = 0;
          reportData[mac][line].gap = 0;
          if (!reportData[mac][line].stdcycletime) {
            reportData[mac][line].stdcycletime = defaultCycletime;
          }
          if (!reportData[mac][line].actualstart) {
            reportData[mac][line].actualstart = currentShiftStart;
          }
          let startDifference = 0;
          if (reportData[mac][line].actualstart > currentShiftStart) {
            startDifference = (reportData[mac][line].actualstart - currentShiftStart) / 1000;
          }
          reportData[mac][line].target = Math
            .round((shiftAvailableTime - startDifference) / reportData[mac][line].stdcycletime);
          reportData[mac][line].gap = reportData[mac][line].target - reportData[mac][line].actual;
        }
      }
      pdiRow.target = 0;
      pdiRow.gap = 0;
      if (!pdiRow.stdcycletime) {
        pdiRow.stdcycletime = defaultCycletime;
      }
      if (!pdiRow.actualstart) {
        pdiRow.actualstart = currentShiftStart;
      }
      let startDifference = 0;
      if (pdiRow.actualstart > dayStart) {
        startDifference = (pdiRow.actualstart - dayStart) / 1000;
      }
      pdiRow.target = Math
        .round((dayAvailableTime - startDifference) / pdiRow.stdcycletime);
      pdiRow.gap = pdiRow.target - pdiRow.actual;
      const summaryData = {
        'Total PDI': pdiRow,
      };
      commit('setLinesData', reportData);
      commit('setSummaryData', summaryData);
    },
  },
});
