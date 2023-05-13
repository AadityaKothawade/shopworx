import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    checkmaster: [],
    planning: {},
    checkmasterResult: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCheckmaster: set('checkmaster'),
    setPlanning: set('planning'),
    setCheckmasterResult: set('checkmasterResult'),
  },
  actions: {
    fetchCheckmaster: async ({ dispatch, commit }, stationname) => {
      commit('setLoading', true);
      commit('setCheckmaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${stationname}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCheckmaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveCheckmaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'checklistdata',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setCheckmasterResult', records);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    submitCheckmaster: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postRecord',
        {
          elementName: 'moduleassemblyqulitygate',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setCheckmasterResult', records);
        commit('setLoading', false);
        return true;
      }
      return false;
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
  },
});
