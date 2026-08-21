import { set } from '@shopworx/services/util/store.helper';
import ApiService from '@shopworx/services/api/api.service';

export default {
  namespaced: true,
  state: {
    health: null,
    loading: false,
    error: null,
    lastRefresh: null,
  },
  mutations: {
    setHealth: set('health'),
    setLoading: set('loading'),
    setError: set('error'),
    setLastRefresh: set('lastRefresh'),
  },
  actions: {
    async fetchHealth({ commit, dispatch }) {
      commit('setLoading', true);
      commit('setError', null);
      try {
        const { data } = await ApiService.get('/api/pulse/health');
        commit('setHealth', data);
        commit('setLastRefresh', new Date().toISOString());
      } catch (err) {
        const message = (err.response && err.response.data && err.response.data.message)
          || err.message
          || 'Failed to fetch pulse health';
        commit('setError', message);
        dispatch(
          'helper/setAlert',
          { show: true, type: 'error', message },
          { root: true },
        );
      } finally {
        commit('setLoading', false);
      }
    },
  },
};
