import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    selectedTheme: null,
    selectedScreen: null,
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
    setSelectedTheme: set('selectedTheme'),
    setSelectedScreen: set('selectedScreen'),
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
  },
  getters: {
    getRandomNumber: () => ({ min, max }) => Math
      .floor(Math.random() * (max * 100 - min * 100) + min * 100) / (min * 100),
  },
});
