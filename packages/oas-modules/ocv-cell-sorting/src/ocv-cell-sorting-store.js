import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellSortingList: [],
    cellGear: [],
  },
  mutations: {
    setCellGear: set('cellGear'),
    setLoading: set('loading'),
    setCellSortingList: set('cellSortingList'),
  },
  actions: {
    fetchCellGear: async ({ commit, dispatch }, { machinename }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cellgear',
          query: `?query=machinename=="${machinename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCellGear', records);
        return true;
      }
      return false;
    },
    fetchCellSortingList: async ({ dispatch, commit }, { queryParam }) => {
      commit('setLoading', true);
      commit('setCellSortingList', []);
      const records = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'ocv',
          queryParam,
          request: { tags: ['date', 'datetime', 'machinename', 'cellbarcode', 'gear', 'gearrange', 'voltage', 'resistance', 'judgementresult', 'ncvoltage', 'kvalue', 'gearngtype', 'ismanual'] },
        },
        { root: true },
      );
      if (records && records.results && records.results.length) {
        const cellSortingData = records.results;
        commit('setCellSortingList', cellSortingData);
        return records;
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
      let apiStatus = false;
      if (records) {
        commit('setLoading', false);
        apiStatus = true;
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'ADDED',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_UPLOADING_FILE',
        }, {
          root: true,
        });
      }
      return apiStatus;
    },
  },
});
