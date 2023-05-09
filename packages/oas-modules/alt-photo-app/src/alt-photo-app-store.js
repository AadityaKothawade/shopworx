import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
  },
  mutations: {
    setLoading: set('loading'),
  },
  actions: {
    postImageData: async ({ commit, dispatch }, imagePayLoad) => {
      commit('setLoading', true);
      let _id = 0;
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'altimages',
          payload: imagePayLoad,
        },
        { root: true },
      );
      if (records && records.id) {
        commit('setLoading', false);
        _id = records.id;
      } else {
        commit('setLoading', false);
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_UPLOADING_FILE',
        }, {
          root: true,
        });
        _id = 0;
      }
      return _id;
    },
    updateBatteryPackBarcode: async ({ commit, dispatch }, payLoad) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'altimages',
          id: payLoad.id,
          payload: { battertpackbarcode: payLoad.batterypackbarcode },
        },
        { root: true },
      );
      if (records && records.id) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
