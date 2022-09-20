import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
  },
  mutations: {
  },
  actions: {
    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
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
