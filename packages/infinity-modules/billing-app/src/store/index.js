import Vue from 'vue';
import Vuex from 'vuex';
import rateMaster from './modules/rateMaster';
import billing from './modules/billing';
import dgBilling from './modules/dgBilling';

Vue.use(Vuex);

export default new Vuex.Store({
  state: {
    loading: false,
    error: null,
    snackbar: {
      show: false,
      message: '',
      color: 'info',
      timeout: 6000,
    },
  },
  mutations: {
    SET_LOADING(state, loading) {
      state.loading = loading;
    },
    SET_ERROR(state, error) {
      state.error = error;
    },
    CLEAR_ERROR(state) {
      state.error = null;
    },
    SHOW_SNACKBAR(state, { message, color = 'info', timeout = 6000 }) {
      state.snackbar = {
        show: true,
        message,
        color,
        timeout,
      };
    },
    HIDE_SNACKBAR(state) {
      state.snackbar.show = false;
    },
  },
  actions: {
    setLoading({ commit }, loading) {
      commit('SET_LOADING', loading);
    },
    setError({ commit }, error) {
      commit('SET_ERROR', error);
    },
    clearError({ commit }) {
      commit('CLEAR_ERROR');
    },
    showSnackbar({ commit }, payload) {
      commit('SHOW_SNACKBAR', payload);
    },
    hideSnackbar({ commit }) {
      commit('HIDE_SNACKBAR');
    },
  },
  modules: {
    rateMaster,
    billing,
    dgBilling,
  },
});
