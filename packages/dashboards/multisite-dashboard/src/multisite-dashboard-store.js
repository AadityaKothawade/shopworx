import HourService from '@shopworx/services/api/hour.service';
import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    currentTime: null,
  },
  mutations: {
    setCurrentTime: set('currentTime'),
  },
  actions: {
    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      console.log('asdfa');
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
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
  },
});
