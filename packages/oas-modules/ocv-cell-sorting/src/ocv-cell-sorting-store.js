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
      console.log(startDate);
      console.log(endDate);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocvcellsorting',
          query: `?query=date>=${startDate}%26%26date<${endDate}`,
          // query: '?query=date>=20230314%26%26date<20230316',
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
