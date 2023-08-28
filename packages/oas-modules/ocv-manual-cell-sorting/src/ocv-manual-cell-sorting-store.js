import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellGear: [],
  },
  mutations: {
    setCellGear: set('cellGear'),
    setLoading: set('loading'),
  },
  actions: {
    fetchCellGear: async ({ commit, dispatch }, { machinename }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cellgear',
          query: `?query=machinename=="${machinename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCellGear', records);
        return true;
      }
      return false;
    },
    saveAllCellSortingData: async ({ commit, dispatch }, payload) => {
      commit('setLoading', true);
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'ocv',
          payload,
        },
        { root: true },
      );
      commit('setLoading', false);
      return created;
    },
  },
});
