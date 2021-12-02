export default ({
  namespaced: true,
  state: {},
  mutations: {},
  actions: {
    fetchRecords: async ({ dispatch }, { elementName, query }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName, query },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
  },
});
