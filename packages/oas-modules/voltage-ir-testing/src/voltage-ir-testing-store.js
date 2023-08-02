import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    moduleBarCode: {},
    moduleStatusList: [],
    moduleCheckPointList: [],
    planning: {},
    previousMachineStatus: {},
  },
  mutations: {
    setLoading: set('loading'),
    setModuleCheckPointList: set('moduleCheckPointList'),
    setModuleBarCode: set('moduleBarCode'),
    setPlanning: set('planning'),
    setModuleStatusList: set('moduleStatusList'),
    setPreviousMachineStatus: set('previousMachineStatus'),
  },
  actions: {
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
    fetchModuleCheckPointList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setModuleCheckPointList', []);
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
        commit('setModuleCheckPointList', sortByModuleOrder);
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
      elementName, machinename, key, barcode, fromdate,
    }) => {
      commit('setLoading', true);
      commit('setPreviousMachineStatus', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${fromdate}&sortquery=createdTimestamp==-1`,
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
  },
});
