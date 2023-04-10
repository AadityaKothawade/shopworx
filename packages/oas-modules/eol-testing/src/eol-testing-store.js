import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    canmasters: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCanmasters: set('canmasters'),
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
    postFileData: async ({ commit, dispatch }, { filePayload, elementData }) => {
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'cantestresult',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        dispatch('updateData', { id: records.id, elementData });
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
