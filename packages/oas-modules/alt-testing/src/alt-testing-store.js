import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    altMasters: [],
  },
  mutations: {
    setLoading: set('loading'),
    setALTMasters: set('altMasters'),
  },
  actions: {
    fetchALTMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setALTMasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'alttestingmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setALTMasters', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveALTTestingRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'alttesting',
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
  },
});
