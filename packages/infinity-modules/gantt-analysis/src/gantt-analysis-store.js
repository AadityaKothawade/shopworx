import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    currentTime: null,
  },
  mutations: {
    setCurrentTime: set('currentTime'),
  },
  actions: {
    fetchRecords: async ({ dispatch }, { elementName, query }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName, query },
        { root: true },
      );
      if (records && records.length) {
        return records;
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
  },
});
