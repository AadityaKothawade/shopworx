import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    pdiCanMaster: [],
    pdiCheckListMaster: [],
    pdiVisualCheckMaster: [],
    pdiPrintSequenceMaster: [],
    pdiPrintElementMaster: {},
    fileData: {},
    planning: {},
  },
  mutations: {
    setLoading: set('loading'),
    setPdiCanMaster: set('pdiCanMaster'),
    setPdiVisualCheckMaster: set('pdiVisualCheckMaster'),
    setPdiCheckListMaster: set('pdiCheckListMaster'),
    setPdiPrintSequenceMaster: set('pdiPrintSequenceMaster'),
    setPdiPrintElementMaster: set('pdiPrintElementMaster'),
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
    fetchPdiCheckMasters: async ({ dispatch, commit }, stationname) => {
      commit('setLoading', true);
      commit('setPdiVisualCheckMaster', []);
      commit('setPdiCheckListMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${stationname}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const groupByRecords = _.groupBy(records, 'group');
        commit('setPdiVisualCheckMaster', groupByRecords.Visual);
        commit('setPdiCheckListMaster', groupByRecords['Check List']);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPdiPrintMaster: async ({ dispatch, commit }, linenmae) => {
      commit('setLoading', true);
      commit('setPdiPrintSequenceMaster', []);
      commit('setPdiPrintElementMaster', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdiprintingmaster',
          query: `?query=linename=="${linenmae}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setPdiPrintSequenceMaster', sortBySequence);
        const groupByRecords = _.groupBy(records, 'fetchparameterelementname');
        commit('setPdiPrintElementMaster', groupByRecords);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPdiPrintingData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      let _query = `?query=batterypackbarcode=="${payload.batterypackbarcode}"`;
      if (payload.elementname === 'repowertestdata') {
        _query += '&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1';
      }
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: payload.elementname,
          query: _query,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return records;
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
      commit('setLoading', false);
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
      commit('setLoading', false);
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
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    savePDICheckMaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'checklistdata',
          payload,
        },
        { root: true },
      );
      if (records) {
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
