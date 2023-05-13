import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    childpart: [],
    torque: [],
    planning: {},
  },
  mutations: {
    setLoading: set('loading'),
    setChildPartData: set('childpart'),
    setTorqueData: set('torque'),
    setPlanning: set('planning'),
  },
  actions: {
    fetchChildPartData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setChildPartData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'bom',
          query: `?query=machinename=="${payload}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setChildPartData', sortBySequence);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchTorqueData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setTorqueData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'torquemaster',
          query: `?query=machinename=="${payload}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setTorqueData', sortBySequence);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveBatteryPackAssemblyData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'batterypackassembly',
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
          `?query=linename=="${payload.linename}"%26%26machinename=="${payload.stationname}"%26%26status=="inProgress"`,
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
    saveAllTorqueData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'torquedata',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
