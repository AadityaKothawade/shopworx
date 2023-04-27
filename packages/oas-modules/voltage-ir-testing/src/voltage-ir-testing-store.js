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
  },
  mutations: {
    setLoading: set('loading'),
    setModuleCheckPointList: set('moduleCheckPointList'),
    setModuleBarCode: set('moduleBarCode'),
    setPlanning: set('planning'),
    setModuleStatusList: set('moduleStatusList'),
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
  },
});
