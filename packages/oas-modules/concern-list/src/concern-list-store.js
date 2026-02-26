import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    defectLoading: false,
    defectListLoading: false,
    defectDataList: [],
    barcodeData: null,
    defectList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setDefectLoading: set('defectLoading'),
    setDefectListLoading: set('defectListLoading'),
    setBarcodeData: set('barcodeData'),
    setDefectList: set('defectList'),
    setDefectDataList: set('defectDataList'),
  },
  actions: {
    fetchDefects: async ({ dispatch, commit }, machinename) => {
      commit('setDefectLoading', true);
      commit('setDefectList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'defects',
          query: `?query=machinename=="${machinename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDefectList', records);
        commit('setDefectLoading', false);
        return true;
      }
      commit('setDefectLoading', false);
      return false;
    },
    fetchBarcodeData: async ({ dispatch, commit }, modulebarcode) => {
      commit('setBarcodeData', null);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: `?query=modulebarcode=="${modulebarcode}"&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setBarcodeData', records[0]);
        // commit('setLoading', false);
        return true;
      }
      // commit('setLoading', false);
      return false;
    },
    fetchDefectData: async ({ dispatch, commit }, modulebarcode) => {
      commit('setDefectListLoading', true);
      commit('setDefectDataList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'defectdata',
          query: `?query=barcode=="${modulebarcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDefectDataList', records);
        commit('setDefectListLoading', false);
        return true;
      }
      commit('setDefectListLoading', false);
      return false;
    },
    updateDefectData: async ({ dispatch }, { id, postData }) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'defectdata',
          id,
          payload: postData,
        },
        { root: true },
      );
      return putParameter;
    },
    createDefect: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'defectdata',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
