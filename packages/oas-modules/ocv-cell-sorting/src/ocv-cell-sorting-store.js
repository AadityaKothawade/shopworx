import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellSortingList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCellSortingList: set('cellSortingList'),
  },
  actions: {
    fetchCellSortingList: async ({ dispatch, commit }, { startDate, endDate }) => {
      commit('setLoading', true);
      commit('setCellSortingList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocv',
          query: `?query=date>=${startDate}%26%26date<${endDate}`,
        },
        { root: true },
      );
      if (records && records.length) {
        const cellSortingData = records;
        commit('setCellSortingList', cellSortingData);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveOcvRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'ocv',
          payload,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCantestresult', records);
        commit('setLoading', false);
        return true;
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_UPLOADING_FILE',
        }, {
          root: true,
        });
        return false;
      }
    },
  },
});
