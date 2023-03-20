import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    shifts: [],
    shiftDurationSum: null,
    siteId: null,
    reportdata: null,
    currentShiftStart: null,
    currentShiftEnd: null,
    currentShiftName: null,
    reportdata258: null,
    reportdata259: null,
  },
  mutations: {
    setLoading: set('loading'),
    setShifts: set('shifts'),
    setShiftDurationSum: set('shiftDurationSum'),
    setSiteId: set('siteId'),
    setReportData: set('reportdata'),
    setCurrentTime: set('currentTime'),
    setCurrentShiftStart: set('currentShiftStart'),
    setCurrentShiftEnd: set('currentShiftEnd'),
    setCurrentShiftName: set('currentShiftName'),
  },
  actions: {
    setLoading: ({ commit }, value) => commit('setLoading', value),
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
    getSubstations: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'substation' },
        { root: true },
      );
      if (records) {
        const machines = sortArray(records, 'name');
        return machines;
      }
      return false;
    },
    getSubstationAlerts: async ({ dispatch }, payload) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'machinestatusdashboard',
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },
    getBusinessHours: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'businesshours' },
        { root: true },
      );
      let sumDuration = 0;
      let currentshiftStart;
      let currentshiftEnd;
      let currentshiftName;
      if (records && records.length) {
        records.forEach((element) => {
          if (element.duration && element.type === 'shift') {
            sumDuration += element.duration;
            currentshiftStart = element.starttime;
            currentshiftEnd = element.endtime;
            currentshiftName = element.shift;
          }
        });
        localStorage.setItem('siteId', records[0].siteId);
        commit('setSiteId', records[0].siteId);
        commit('setShiftDurationSum', sumDuration);
        commit('setCurrentShiftStart', currentshiftStart);
        commit('setCurrentShiftEnd', currentshiftEnd);
        commit('setCurrentShiftName', currentshiftName);
        return true;
      }
      return false;
    },
    getThroughputData: async ({ dispatch }, payload) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'throughputtoday',
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
    getLastBatch: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: '?query=status=="complete"&sortquery=sortindex==-1&pagenumber=1&pagesize=1',
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getYeildToday: async ({ dispatch }, payload) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'yeildtoday',
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
    getBatches: async ({ getters, dispatch }) => {
      const { shiftStartTime } = getters;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=status=="complete"%26%26actualend>=${shiftStartTime}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getCurrentBatch: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: '?query=status=="inProgress"&sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getShiftDetails: async ({ dispatch }, payload) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
    getProductionStatus: async ({ dispatch }, payload) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'productionstatus',
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
  },
  getters: {
    getRandomNumber: () => ({ min, max }) => Math
      .floor(Math.random() * (max * 100 - min * 100) + min * 100) / (min * 100),
    shiftStartTime: ({ shifts }) => {
      const shiftTime = shifts.map((ele) => {
        let currentShift = 0;
        if (ele.type === 'shift') {
          const [starthr, startmin] = ele.starttime.split(':');
          const [endhr, endmin] = ele.endtime.split(':');
          const date = (new Date().toISOString().split('T')[0]).replaceAll('-', '');
          const currentDate = new Date();
          const year = date.substring(0, 4);
          const month = date.substring(6, 4);
          const day = date.substring(8, 6);
          const hour = currentDate.getHours();
          const min = currentDate.getMinutes();
          const currentTimeInMillis = new Date(year, month - 1, day, parseInt(hour, 10),
            parseInt(min, 10), 0).getTime();
          const currentShiftStartTime = new Date(year, month - 1, day, parseInt(starthr, 10),
            parseInt(startmin, 10), 0).getTime();
          const currentShiftEndTime = new Date(year, month - 1, day, parseInt(endhr, 10),
            parseInt(endmin, 10), 0).getTime();
          currentShift = currentTimeInMillis >= currentShiftStartTime
            && currentTimeInMillis <= currentShiftEndTime ? currentShiftStartTime : 0;
          return currentShift;
        }
        return currentShift;
      });
      const findShiftTime = shiftTime.findIndex((obj) => obj > 0);
      return shiftTime[findShiftTime];
    },
  },
});
