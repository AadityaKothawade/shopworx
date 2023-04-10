import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    canmasters: [],
    fileData: {},
    cantestresult: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCanmasters: set('canmasters'),
    setFileData: set('fileData'),
    setCantestresult: set('cantestresult'),
  },
  actions: {
    fetchCamsMasters: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setCanmasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'canmaster',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCanmasters', records);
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
    postFileData: async ({ commit, dispatch }, { filePayload, elementData }) => {
      commit('setCanmasters', {});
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
        dispatch('updateData', { id: records.id, elementData });
        commit('setFileData', { id: records.id, 'Created At': records['Created At'], elementData });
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
