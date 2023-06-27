import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    records: null,
  },
  mutations: {
    setRecords: set('records'),
  },
  actions: {

    fetchBOMRecords: async ({ rootState, dispatch, commit }) => {
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'bom',
          query: `?query=machinename=="${selectedSubAsset}"&sortquery=sequence==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setRecords', records);
      } else {
        commit('setRecords', []);
      }
    },
  },
});
