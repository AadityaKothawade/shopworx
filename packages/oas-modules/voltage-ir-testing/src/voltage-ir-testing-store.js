import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    moduleBarCode: {},
    voltageIrConfig: {},
    moduleStatusList: [],
    modulecellmaster: [],
    packCheckPoint: [],
    sopImages: [],
    voltageIRList: [],
    planning: {},
    previousMachineStatus: {},
  },
  mutations: {
    setLoading: set('loading'),
    setModulecellmaster: set('modulecellmaster'),
    setpackCheckPoint: set('packCheckPoint'),
    setVoltageIrConfig: set('voltageIrConfig'),
    setModuleBarCode: set('moduleBarCode'),
    setPlanning: set('planning'),
    setSOPImages: set('sopImages'),
    setModuleStatusList: set('moduleStatusList'),
    setVoltageIRList: set('voltageIRList'),
    setPreviousMachineStatus: set('previousMachineStatus'),
  },
  actions: {
    fetchVoltageIR: async ({ dispatch, commit }, packbarcode) => {
      commit('setLoading', true);
      commit('setModuleBarCode', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'virtester',
          query: `?query=packbarcode=="${packbarcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setVoltageIRList', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchModuleBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setModuleBarCode', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'moduleassemblycellscanning',
          query: `?query=modulebarcode=="${payload}"&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setModuleBarCode', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchModulecellmaster: async ({ dispatch, commit }, payload) => {
      commit('setModulecellmaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'modulecellmaster',
          query: `?query=linename=="${payload.linename}"%26%26customer=="${payload.customer}"%26%26variant=="${payload.variant}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortByModuleOrder = _.chain(records)
          .sortBy('moduleorder')
          .value();
        commit('setModulecellmaster', sortByModuleOrder);
        return true;
      }
      return false;
    },
    fetchPackCheckPoint: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setpackCheckPoint', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'modulecellmaster',
          query: `?query=linename=="${payload.linename}"%26%26customer=="${payload.customer}"%26%26model=="${payload.model}"%26%26modulename=="${payload.modulename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortByModuleOrder = _.chain(records)
          .sortBy('moduleorder')
          .value();
        commit('setpackCheckPoint', sortByModuleOrder);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchVoltageIrConfig: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      commit('setVoltageIrConfig', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'voltageirconfig',
          query: `?query=customer=="${customer}"&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setVoltageIrConfig', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveAllCheckPointData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'virtester',
          payload,
        },
        { root: true },
      );
      return created;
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
    fetchAllModules: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setModuleStatusList', []);
      const records = await dispatch(
        'report/executeReport',
        {
          reportName: 'virmodulevalidation',
          payload,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setModuleStatusList', JSON.parse(records).reportData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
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
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${startdate}&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      let result = { qualityresult: false };
      if (records && records.length) {
        if (records[0].qualityresult === 'OK' || records[0].qualityresult === 'BYPASS' || records[0].status === 'complete') {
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
    fetchGearRangeMaster: async ({ dispatch, commit }, { customer, gear }) => {
      commit('setLoading', true);
      const queryParam = `?query=customer=="${customer}"%26%26gear=="${gear}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`;
      const request = { tags: ['minvoltage', 'maxvoltage', 'minresistance', 'maxresistance'] };
      const records = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'cellgear',
          queryParam,
          request,
        },
        { root: true },
      );
      if (records.results && records.results.length) {
        return records.results[0];
      }
      return [];
    },
    fetchModuleGear: async ({ dispatch, commit }, modulebarcode) => {
      commit('setLoading', true);
      const queryParam = `?query=modulebarcode=="${modulebarcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`;
      const request = { tags: ['customer', 'model', 'variant', 'gear', 'modulename'] };
      const records = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'barcodedata',
          queryParam,
          request,
        },
        { root: true },
      );
      if (records.results && records.results.length) {
        return records.results[0];
      }
      commit('setLoading', false);
      return [];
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
    fetchSOPLink: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setSOPImages', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'filemaster',
          query: `?query=machinename=="${payload.machinename}"&&partname=="${payload.model}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSOPImages', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    getImage: async (a, downloadLink) => {
      const { data } = await FileService.getInlineImage(downloadLink);
      return window.URL.createObjectURL(data);
    },
  },
});
