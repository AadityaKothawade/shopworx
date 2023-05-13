import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    planning: {},
  },
  mutations: {
    setLoading: set('loading'),
    setPlanning: set('planning'),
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
          payload: { batterypackbarcode: payLoad.batterypackbarcode },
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
    fetchInProgressPlanList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlanning', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query:
          `?query=linename=="${payload.linename}"%26%26machinename=="${payload.machinename}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlanning', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
