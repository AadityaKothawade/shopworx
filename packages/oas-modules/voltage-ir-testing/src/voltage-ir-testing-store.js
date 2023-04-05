import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    moduleBarCode: {},
    moduleCheckPointList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setModuleCheckPointList: set('moduleCheckPointList'),
    setModuleBarCode: set('moduleBarCode'),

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
      commit('moduleCheckPointList', []);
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
        console.log(sortByModuleOrder);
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
          elementName: 'moduleassemblycellscanning',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
