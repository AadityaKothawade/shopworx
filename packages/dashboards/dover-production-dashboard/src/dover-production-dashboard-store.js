import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
import ReportData from './dummy-data/dummydata.json';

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
    finalProdYTD: {},
    finalProdDay: {},
    stagewiseMTD: {},
    stagewiseDay: {},
    wip: {},
    oeeDay: {},
    oeeYTD: {},
    rework: {},
    shortage: {},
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
    setFinalProdYTD: set('finalProdYTD'),
    setFinalProdDay: set('finalProdDay'),
    setStagewiseMTD: set('stagewiseMTD'),
    setStagewiseDay: set('stagewiseDay'),
    setOEEDay: set('oeeDay'),
    setWIP: set('wip'),
    setOEEYTD: set('oeeYTD'),
    setRework: set('rework'),
    setShortage: set('shortage'),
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
    getReportData: async ({ dispatch, commit }) => {
      const data = ReportData;
      dispatch('finalProdYTD', data.finalProdYTD);
      dispatch('finalProdDay', data.finalProdDay);
      // commit('setFinalProdDay', data.finalProdDay);
      dispatch('stagewiseMTD', data.stagewiseMTD);
      // commit('setStagewiseMTD', data.stagewiseMTD);
      dispatch('stagewiseDay', data.stagewiseDay);
      // commit('setStagewiseDay', data.stagewiseDay);
      dispatch('wip', data.wip);
      // commit('setWIP', data.wip);
      dispatch('oeeDay', data.oeeDay);
      // commit('setOEEDay', data.oeeDay);
      dispatch('oeeYTD', data.oeeYTD);
      // commit('setOEEYTD', data.oeeYTD);
      commit('setRework', data.rework);
      commit('setShortage', data.shortage);
    },
    finalProdYTD: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const dispatched = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        produced.push(d.produced);
        dispatched.push(d.dispatched);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Produced',
          color: '#7bb4ec',
          data: produced,
        },
        {
          name: 'Dispatched',
          color: '#6ec84b',
          data: dispatched,
        },
      ];
      commit('setFinalProdYTD', chartData);
    },
    finalProdDay: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const dispatched = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        produced.push(d.produced);
        dispatched.push(d.dispatched);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Produced',
          color: '#7bb4ec',
          data: produced,
        },
        {
          name: 'Dispatched',
          color: '#6ec84b',
          data: dispatched,
        },
      ];
      commit('setFinalProdDay', chartData);
    },
    stagewiseMTD: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        produced.push(d.produced);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Produced',
          color: '#7bb4ec',
          showInLegend: false,
          data: produced,
        },
      ];
      commit('setStagewiseMTD', chartData);
    },
    stagewiseDay: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        produced.push(d.produced);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Produced',
          color: '#7bb4ec',
          showInLegend: false,
          data: produced,
        },
      ];
      commit('setStagewiseDay', chartData);
    },
    wip: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        produced.push(d.produced);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'WIP',
          color: '#7bb4ec',
          showInLegend: false,
          data: produced,
        },
      ];
      commit('setWIP', chartData);
    },
    oeeDay: async ({ commit }, data) => {
      const category = [];
      const value = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        value.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'OEE',
          color: '#7bb4ec',
          showInLegend: false,
          data: value,
        },
      ];
      commit('setOEEDay', chartData);
    },
    oeeYTD: async ({ commit }, data) => {
      const category = [];
      const value = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.name);
        value.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'OEE',
          color: '#7bb4ec',
          showInLegend: false,
          data: value,
        },
      ];
      commit('setOEEYTD', chartData);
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
