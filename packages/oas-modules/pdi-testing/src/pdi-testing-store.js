import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    pdiCanMaster: [],
    pdiCheckListMaster: [],
    pdiVisualCheckMaster: [],
    fileData: {},
    planning: {},
  },
  mutations: {
    setLoading: set('loading'),
    setPdiCanMaster: set('pdiCanMaster'),
    setPdiVisualCheckMaster: set('pdiVisualCheckMaster'),
    setPdiCheckListMaster: set('pdiCheckListMaster'),
    setFileData: set('fileData'),
    setPlanning: set('planning'),
  },
  actions: {
    fetchPdiCamsMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiCanMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdicanmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const groupByRecords = _.groupBy(records, 'cannumber');
        commit('setPdiCanMaster', groupByRecords);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPdiVisualCheckMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiVisualCheckMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdivisualcheckmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPdiVisualCheckMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPdiCheckListMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiCheckListMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdichecklistmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPdiCheckListMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    savePDICanRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'pditesting',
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
    savePDICanMaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'cantestresult',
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
    savePdiNGTrackingMasters: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'pdingtracker',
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
    savePDIVisualCheckMaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'pdivisualcheck',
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
    savePDICheckListMaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'pdichecklist',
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
      commit('setFileData', {});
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
    fetchInProgressPlanList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlanning', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query:
          `?query=linename=="${payload.linename}"%26%26stationname=="${payload.stationname}"%26%26status=="inProgress"`,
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
