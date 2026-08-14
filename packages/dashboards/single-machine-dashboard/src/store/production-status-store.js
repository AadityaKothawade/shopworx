export default {
  namespaced: true,

  state: {
    productionstatus: null,
  },

  mutations: {
    SET_PRODUCTIONSTATUS_DATA(state, payload) {
      state.productionstatus = payload;
    },
  },
};
