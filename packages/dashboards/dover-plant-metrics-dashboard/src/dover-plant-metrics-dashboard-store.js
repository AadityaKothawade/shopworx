import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
import ReportData from './dummy-data/dummydata.json';

export default ({
  namespaced: true,
  state: {
    loading: false,
    lines: [],
    months: ['-', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    currentTime: null,
    currentShift: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedLine: null,
    year: null,
    shifts: [],
    safeToStart: {},
    inProcess: {},
    supplier: {},
    stagewiseDay: {},
    finalProdMTD: {},
    finalProdYTD: {},
    wip: {},
    meterMTD: {},
    meterYTD: {},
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
    setYear: set('year'),
    setSafeToStart: set('safeToStart'),
    setInProcess: set('inProcess'),
    setSupplier: set('supplier'),
    setStagewiseDay: set('stagewiseDay'),
    setFinalProdMTD: set('finalProdMTD'),
    setFinalProdYTD: set('finalProdYTD'),
    setWIP: set('wip'),
    setMeterMTD: set('meterMTD'),
    setMeterYTD: set('meterYTD'),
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
          commit('setYear', data.year);
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },
    getReportData: async ({
      commit, dispatch,
    }) => {
    // getReportData: async ({
    //   state, rootState, dispatch, commit,
    // }, lineName) => {
      // const { currentDate, year } = state;
      // let monthStart = `${currentDate}`;
      // monthStart = monthStart.split('');
      // monthStart[monthStart.length - 2] = '0';
      // monthStart[monthStart.length - 1] = '1';
      // const yearStart = +`${year}0101`;
      // monthStart = +(monthStart.join(''));
      // const { activeSite } = rootState.user;
      // const payload = {
      //   siteid: activeSite,
      //   dateVal: currentDate, // 20230717,
      //   yearStart, // yearStart: 20230101,
      //   monthStart, // monthStart: 20230701,
      //   lineFilter: lineName,
      // };
      // let data = await dispatch(
      //   'report/executeReport',
      //   {
      //     reportName: 'doverproductiondashboard',
      //     payload,
      //   },
      //   { root: true },
    // );
      const data = ReportData;
      if (data) {
        // data = JSON.parse(data);
        commit('setSafeToStart', data.safeToStart);
        dispatch('inProcess', data.inProcess);
        dispatch('supplier', data.supplier);
        dispatch('stagewiseDay', data.stagewiseDay);
        dispatch('finalProdMTD', data.finalProdMTD);
        dispatch('finalProdYTD', data.finalProdYTD);
        dispatch('wip', data.wip);
        dispatch('meterMTD', data.meterMTD);
        dispatch('meterYTD', data.meterYTD);
      }
    },
    inProcess: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        produced.push(d.count);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Occurrences',
          color: '#7bb4ec',
          data: produced,
        },
      ];
      commit('setInProcess', chartData);
    },
    supplier: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        produced.push(d.count);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Supplier',
          color: '#7bb4ec',
          data: produced,
        },
      ];
      commit('setSupplier', chartData);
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
    finalProdMTD: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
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
      commit('setFinalProdMTD', chartData);
    },
    finalProdYTD: async ({ commit, state }, data) => {
      const { months } = state;
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        debugger;
        const month = months[d.name];
        category.push(month);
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
      commit('setFinalProdYTD', chartData);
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
    meterMTD: async ({ commit }, data) => {
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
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
      commit('setMeterMTD', chartData);
    },
    meterYTD: async ({ commit, state }, data) => {
      const { months } = state;
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        const month = months[d.name];
        category.push(month);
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
      commit('setMeterYTD', chartData);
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
