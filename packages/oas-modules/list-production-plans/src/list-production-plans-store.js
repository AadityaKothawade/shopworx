import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellProductionList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCellProductionList: set('cellProductionList'),
  },
  actions: {
    fetchCellSortingList: async ({ dispatch, commit }, { startDate, endDate }) => {
      commit('setLoading', true);
      commit('setCellProductionList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocvcellsorting',
          query: `?query=date>=${startDate}%26%26date<${endDate}`,
        },
        { root: true },
      );
      if (records && records.length) {
        const cellProductionData = records;
        commit('setCellProductionList', cellProductionData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
