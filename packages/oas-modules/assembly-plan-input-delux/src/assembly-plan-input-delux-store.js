import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machines: [],
    lastRefreshedAt: null,
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
  },
  actions: {
    fetchMachine: async ({ dispatch, commit, rootState }) => {
      commit('setMachineDetails', null);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=machinename=="${selectedSubAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachineDetails', records[0]);
        return true;
      }
      return false;
    },
    fetchPlans: async ({ dispatch, commit }) => {
      commit('setPlans', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: '?query=stagename=="Inner Output"%7C%7Cstagename=="Outer Output"%7C%7Cstagename=="Assembly"&sortquery=createdTimestamp==1',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log('RECO', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setPlans', records);
        return records;
      }
      return false;
    },
    fetchProductionDetails: async ({ dispatch }, qrcode) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=semifinishedbarcode=="${qrcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    saveOuterLineOutput: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'outerlineoutput',
          payload,
        },
        { root: true },
      );
      console.log('created', created);
      if (created && created.id) {
        return true;
      }
      return false;
    },
  },
});
