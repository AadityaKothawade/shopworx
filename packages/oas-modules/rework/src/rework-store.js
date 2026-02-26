import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
  },
  actions: {
    fetchDefectReasons: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'defectreasons',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDefectReasons', records);
        return true;
      }
      return false;
    },

    fetchMetalStripRecords: async ({ dispatch }, metalstrip) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=metalstrip=="${metalstrip}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },

    createDefects: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'defect',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
