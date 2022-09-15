import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    fetchPlans: async ({ dispatch, commit }, selectedMachine) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=machinename=="${selectedMachine}"%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlans', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
  getters: {
  },
});
