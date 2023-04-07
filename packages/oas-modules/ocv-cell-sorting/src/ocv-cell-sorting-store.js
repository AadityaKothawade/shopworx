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
    fetchCellSortingList: async ({ dispatch, commit }, { startDate, endDate }) => {
      commit('setLoading', true);
      commit('setCellSortingList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocvcellsorting',
          query: `?query=date>=${startDate}%26%26date<${endDate}`,
        },
        { root: true },
      );
      if (records && records.length) {
        const cellSortingData = records;
        commit('setCellSortingList', cellSortingData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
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
  },
});
