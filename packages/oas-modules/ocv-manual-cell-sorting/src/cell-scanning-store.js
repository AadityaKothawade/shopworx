import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellBarcodes: [],
    cellBarcodeMapping: {},
    latestBarcode: {},
    barcodedata: false,
    ocvModuleList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCellBarcodes: set('cellBarcodes'),
    setCellBarcodeDetails(state, { cellBarcode, cellBarcodeDetail, index }) {
      state.cellBarcodes[index - 1] = cellBarcodeDetail;
      state.cellBarcodeMapping[cellBarcode] = cellBarcodeDetail;
    },
  },
  actions: {
    saveAllCellBarcodeData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'ocv',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
