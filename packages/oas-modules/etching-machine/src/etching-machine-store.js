import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    batterpackdata: [],
  },
  mutations: {
    setLoading: set('loading'),
    setBatterpackdata: set('batterpackdata'),
  },
  actions: {
    fetchBatteryPackBarcodeData: async ({ dispatch, commit }, { query }) => {
      commit('setLoading', true);
      commit('setBatterpackdata', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackbarcodedata',
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setBatterpackdata', records);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return false;
    },
    fetchLines: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      const queryParam = '';
      const request = { tags: ['linename', 'linenumber', 'linecode'] };
      const records = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'machine',
          queryParam,
          request,
        },
        { root: true },
      );
      if (records.results && records.results.length) {
        commit('setLoading', false);
        return records.results;
      }
      commit('setLoading', false);
      return [];
    },
    sendToEtching: async ({ dispatch, commit }, { payload }) => {
      commit('setLoading', true);
      const elementName = 'barcodeetching';
      const records = await dispatch(
        'element/postRecord',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    updateBatteryPackBarcode: async ({ commit, dispatch }, id) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'batterypackbarcodedata',
          id,
          payload: { etchingsend: true },
        },
        { root: true },
      );
      if (records && records.id) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
