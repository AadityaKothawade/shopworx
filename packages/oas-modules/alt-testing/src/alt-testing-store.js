import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    altMasters: [],
    fileData: {},
    cantestresult: [],
  },
  mutations: {
    setLoading: set('loading'),
    setALTMasters: set('altMasters'),
    setFileData: set('fileData'),
    setCantestresult: set('cantestresult'),
  },
  actions: {
    fetchALTMasters: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setALTMasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'alttestingmaster',
          query: '?query=linename=="Line1"',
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
    saveEOLRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'cantestresult',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setCantestresult', records);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    postFileData: async ({ commit, dispatch }, { filePayload }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'canfiles',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        commit('setFileData', { id: records.id, 'Created At': records['Created At'] });
        commit('setLoading', false);
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_UPLOADING_FILE',
        }, {
          root: true,
        });
      }
    },
  },
});
