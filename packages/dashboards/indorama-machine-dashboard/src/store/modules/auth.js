export default {
  namespaced: true,
  state: {
    userId: null,
    customerId: null,
    shop: null,
  },
  mutations: {
    SET_USER_ID(state, payload) {
      state.userId = payload;
    },
    SET_CUSTOMER_ID(state, payload) {
      state.customerId = payload;
    },
  },
};
