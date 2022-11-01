import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    shifts: [],
    reportdata: null,
    reportdata258: null,
    reportdata259: null,
  },
  mutations: {
    setLoading: set('loading'),
    setShifts: set('shifts'),
    setReportData: set('reportdata'),
    setCurrentTime: set('currentTime'),
  },
  actions: {
    setLoading: ({ commit }, value) => commit('setLoading', value),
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
    // getShifts: async ({ commit, dispatch }) => {
    //   const records = await dispatch(
    //     'element/getRecords',
    //     {
    //       elementName: 'businesshours',
    //       query: '?sortquery=sortindex==1',
    //     },
    //     { root: true },
    //   );
    //   if (records && records.length) {
    //     commit('setShifts', records);
    //     return records;
    //   }
    //   return false;
    // },
    // getReportData: async ({ dispatch, commit }, isPrediction) => {
    //   const shifts = await dispatch('getShifts');
    //   const [shift] = shifts;
    //   const currentday = new Date().getDate();
    //   const currenthour = new Date().getHours();
    //   const date = currenthour < shift.starttime ? currentday - 1 : currentday;
    //   const startdate = new Date(`${new Date()
    // .getFullYear()}-${new Date().getMonth() + 1}-${date} ${shift.starttime}`).getTime();
    //   const enddate = Date.now();
    //   const payload = {
    //     startdate,
    //     enddate,
    //   };
    //   let reportData = await dispatch(
    //     'report/executeReport',
    //     {
    //       reportName: 'dashboardreport',
    //       payload,
    //     },
    //     { root: true },
    //   );
    //   reportData = JSON.parse(reportData);
    //   console.log(reportData, 'reportData');
    //   commit('setReportData', reportData);
    //   if (!isPrediction) {
    //     const { tlabel } = reportData.reportdatacols[0];
    //     await dispatch('getReportData258', { startdate, enddate, tlabel });
    //     await dispatch('getReportData259', { startdate, enddate, tlabel });
    //   }
    // },
  },
  getters: {
    getRandomNumber: () => ({ min, max }) => Math
      .floor(Math.random() * (max * 100 - min * 100) + min * 100) / (min * 100),
  },
});
