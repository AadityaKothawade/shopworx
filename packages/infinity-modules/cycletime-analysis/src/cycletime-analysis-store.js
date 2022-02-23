import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    dateRange: [new Date().toISOString().substr(0, 10),
      new Date().toISOString().substr(0, 10)],
  },
  mutations: {
    setDateRange: set('dateRange'),
  },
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
