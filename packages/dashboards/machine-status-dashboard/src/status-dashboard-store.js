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
  },
  getters: {
    getRandomNumber: () => ({ min, max }) => Math
      .floor(Math.random() * (max * 100 - min * 100) + min * 100) / (min * 100),
  },
});
