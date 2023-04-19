import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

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
          elementName: 'pdicanmaster',
          query: '?query=linename=="Line-1"',
        },
        { root: true },
      );
      if (records && records.length) {
        const groupByRecords = _.groupBy(records, 'cannumber');
        commit('setCanmasters', groupByRecords);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchVisualCheckMasters: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setCanmasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdivisualcheckmaster',
          query: '?query=linename=="Line1"',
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
    fetchPDICHeckListMasters: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setCanmasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdichecklistmaster',
          query: '?query=linename=="Line1"',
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
