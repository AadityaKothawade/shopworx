import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellGear: [],
    cellBarcodes: [],
    cellBarcodeMapping: {},
    latestBarcode: {},
    barcodedata: false,
    ocvModuleList: [],
  },
  mutations: {
    setCellGear: set('cellGear'),
    setLoading: set('loading'),
    setCellBarcodes: set('cellBarcodes'),
    setCellBarcodeDetails(state, { cellBarcode, cellBarcodeDetail, index }) {
      state.cellBarcodes[index - 1] = cellBarcodeDetail;
      state.cellBarcodeMapping[cellBarcode] = cellBarcodeDetail;
    },
  },
  actions: {
    fetchCellGear: async ({ commit, dispatch }, linename) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cellgear',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCellGear', records);
        return true;
      }
      return false;
    },
    saveAllCellSortingData: async ({ commit, dispatch }, payload) => {
      commit('setLoading', true);
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'ocv',
          payload,
        },
        { root: true },
      );
      commit('setLoading', false);
      return created;
    },
  },
});
