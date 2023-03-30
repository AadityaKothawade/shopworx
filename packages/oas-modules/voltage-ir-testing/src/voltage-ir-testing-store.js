import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    moduleCheckPointList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setModuleCheckPointList: set('moduleCheckPointList'),
  },
  actions: {
    fetchModuleCheckPointList: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('moduleCheckPointList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'vircheckpointmaster',
        },
        { root: true },
      );
      if (records && records.length) {
        const moduleCheckPointData = records;
        commit('setModuleCheckPointList', moduleCheckPointData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
