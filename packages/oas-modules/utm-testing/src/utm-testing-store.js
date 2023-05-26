import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    utmmaster: [],
    fileData: {},
  },
  mutations: {
    setLoading: set('loading'),
    setFileData: set('fileData'),
    setUtmMaster: set('utmmaster'),
  },
  actions: {
    fetchUTMMaster: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setUtmMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'utmmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setUtmMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    postFileData: async ({ commit, dispatch }, { filePayload }) => {
      commit('setLoading', true);
      commit('setFileData', {});
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'filemaster',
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
    uploadFileId: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/postRecord',
        {
          elementName: 'utmresult',
          payload,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
