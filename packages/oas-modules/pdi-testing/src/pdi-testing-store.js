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
    previousMachineStatus: {},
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
    setPreviousMachineStatus: set('previousMachineStatus'),
  },
  actions: {
    fetchPdiCanMasters: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPdiCanMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'canmaster',
          query: `?query=machinename=="${payload.machinename}"%26%26model=="${payload.model}"%26%26isactive==true&sortquery=canposition==1`,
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
    fetchPdiCheckMasters: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPdiVisualCheckMaster', []);
      commit('setPdiCheckListMaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${payload.machinename}"&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const groupByRecords = _.groupBy(records, 'group');
        const visualchecklist = groupByRecords.Visual || [];
        commit('setPdiVisualCheckMaster', visualchecklist);
        const checklist = groupByRecords['Check List'] || [];
        commit('setPdiCheckListMaster', checklist);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPdiPrintMaster: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPdiPrintSequenceMaster', []);
      commit('setPdiPrintElementMaster', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdiprintingmaster',
          query: `?query=linename=="${payload.linename}"%26%26model=="${payload.model}"&sortquery=sequence==1`,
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
      const today = new Date();
      let dateFrom = today.setDate(today.getDate() - (payload.dayThreshold || 10));
      dateFrom = new Date(dateFrom);
      let month = dateFrom.getMonth() + 1;
      month = month < 10 ? `0${month}` : month;
      let date = dateFrom.getDate();
      date = date < 10 ? `0${date}` : date;
      const fullDate = +`${today.getFullYear()}${month}${date}`;
      let _query = `?query=batterypackbarcode=="${payload.batterypackbarcode}"%26%26date>=${fullDate}`;
      if (payload.elementname === 'repowertestdata') {
        _query += '&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1';
      } else {
        _query += '&sortquery=createdTimestamp==-1';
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
    saveBulkRecords: async ({ dispatch }, { payload, elementName }) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      return created;
    },
    checkPreviousMachineStatus: async ({ dispatch, commit }, {
      elementName, machinename, key, barcode, startdate,
    }) => {
      commit('setLoading', true);
      commit('setPreviousMachineStatus', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${startdate}&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      let result = { qualityresult: false };
      if (records && records.length) {
        if (records[0].qualityresult === 'OK' || records[0].qualityresult === 'BYPASS') {
          result = { ...records[0], ...result };
          result.qualityresult = true;
        }
        commit('setPreviousMachineStatus', result);
        commit('setLoading', false);
        return true;
      }
      commit('setPreviousMachineStatus', result);
      commit('setLoading', false);
      return false;
    },
    checkBarcodeAlreadyProcessed: async ({ dispatch, commit }, { plan, batterypackbarcode }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pditesting',
          query: `?query=machinename=="${plan.machinename}"%26%26batterypackbarcode=="${batterypackbarcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records.length) {
        commit('setLoading', false);
        return records[0];
      }
      commit('setLoading', false);
      return false;
    },
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26barcodetype=="Pack"%26%26name=="packno"&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return records[0].size;
      }
      commit('setLoading', false);
      return 0;
    },
  },
});
