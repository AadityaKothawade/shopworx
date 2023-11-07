import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
// import ReportData from './dummy-data/dummydata.json';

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
    manpowerMTD: {},
    productPerPersonDispenser: {},
    productPerPersonMeter: {},
    shortageMTD: {},
    shortageYTD: {},
    availabilityMTD: {},
    qualityMTD: {},
    oeeMTD: {},
    oeeYTD: {},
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
    setManpowerMTD: set('manpowerMTD'),
    setProductPerPersonDispenser: set('productPerPersonDispenser'),
    setProductPerPersonMeter: set('productPerPersonMeter'),
    setShortageMTD: set('shortageMTD'),
    setShortageYTD: set('shortageYTD'),
    setAvailabilityMTD: set('availabilityMTD'),
    setQualityMTD: set('qualityMTD'),
    setOEEMTD: set('oeeMTD'),
    setOEEYTD: set('oeeYTD'),
    setYear: set('year'),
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
      state, rootState, dispatch,
    }, lineName) => {
      const { currentDate, year } = state;
      let monthStart = `${currentDate}`;
      monthStart = monthStart.split('');
      monthStart[monthStart.length - 2] = '0';
      monthStart[monthStart.length - 1] = '1';
      const yearStart = +`${year}0101`;
      monthStart = +(monthStart.join(''));
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        yearStart, // yearStart: 20230101,
        monthStart, // monthStart: 20230701,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'doverproductivitymetricsdashboard',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        dispatch('manpowerMTD', data.manpowerMTD);
        dispatch('productPerPersonDispenser', data.productPerPersonDispenser);
        dispatch('productPerPersonMeter', data.productPerPersonMeter);
        dispatch('shortageMTD', data.shortageMTD);
        dispatch('shortageYTD', data.shortageYTD);
        dispatch('oeeMonthly', lineName);
        dispatch('oeeYearly', lineName);
        // dispatch('availabilityMTD', data.availabilityMTD);
        // dispatch('qualityMTD', data.qualityMTD);
        // dispatch('oeeMTD', data.oeeMTD);
        // dispatch('oeeYTD', data.oeeYTD);
      }
    },
    oeeMonthly: async ({
      state, rootState, dispatch,
    }, lineName) => {
      const { currentDate } = state;
      let monthStart = `${currentDate}`;
      monthStart = monthStart.split('');
      monthStart[monthStart.length - 2] = '0';
      monthStart[monthStart.length - 1] = '1';
      monthStart = +(monthStart.join(''));
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        end: currentDate, // 20230717,
        start: monthStart, // monthStart: 20230701,
        lineFilter: lineName,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'doveroeemonthly',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        dispatch('availabilityMTD', data);
        dispatch('qualityMTD', data);
        dispatch('oeeMTD', data);
        // dispatch('oeeYTD', data.oeeYTD);
      }
    },
    oeeYearly: async ({
      state, rootState, dispatch,
    }, lineName) => {
      const { currentDate, year } = state;
      const yearStart = +`${year}0101`;
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        end: currentDate, // 20230717,
        start: yearStart, // yearStart: 20230101,
        lineFilter: lineName,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'doveroeeyearly',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        dispatch('oeeYTD', data);
      }
    },
    manpowerMTD: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setManpowerMTD', chartData);
    },
    productPerPersonDispenser: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setProductPerPersonDispenser', chartData);
    },
    productPerPersonMeter: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setProductPerPersonMeter', chartData);
    },
    shortageMTD: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.value);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setShortageMTD', chartData);
    },
    shortageYTD: async ({ commit, state }, data) => {
      const { months } = state;
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        const month = months[d.name];
        category.push(month);
        produced.push(d.count);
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
      commit('setShortageYTD', chartData);
    },
    availabilityMTD: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.availability);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setAvailabilityMTD', chartData);
    },
    qualityMTD: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.quality);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setQualityMTD', chartData);
    },
    oeeMTD: async ({ commit }, data) => {
      const category = [];
      const count = [];
      const chartData = {};
      data.forEach((d) => {
        category.push(d.day);
        count.push(d.oee);
      });
      chartData.categories = category;
      chartData.series = [
        {
          name: 'Count',
          color: '#7bb4ec',
          showInLegend: false,
          data: count,
        },
      ];
      commit('setOEEMTD', chartData);
    },
    oeeYTD: async ({ commit, state }, data) => {
      const { months } = state;
      const category = [];
      const produced = [];
      const chartData = {};
      data.forEach((d) => {
        const month = months[d.month];
        category.push(month);
        produced.push(d.oee);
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
