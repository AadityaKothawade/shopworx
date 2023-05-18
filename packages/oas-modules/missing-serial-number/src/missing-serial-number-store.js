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
    createNewSerialNumber: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'missingserialnumber',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    fetchFromMissingStripNumber: async ({ dispatch }, metalstrip) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'missingserialnumber',
          query: `?query=metalstrip=="${metalstrip}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
  },
});
