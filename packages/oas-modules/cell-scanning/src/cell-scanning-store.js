import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellSortingList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCellSortingList: set('cellSortingList'),
  },
  actions: {
    fetchCellSortingList: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setCellSortingList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocvcellsorting',
          query: '?query=date>=20230314%26%26date<20230316',
        },
        { root: true },
      );
      if (records && records.length) {
        const cellShortingData = records;
        commit('setCellSortingList', cellShortingData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },

    saveBarcodeData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'barcodedata',
          payload,
        },
        { root: true },
      );
      return created;
    },

    saveAllCellBarcodeData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'moduleassemblycellscanning',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
