import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellBarcodes: [],
    cellBarcodeMapping: {},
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
    fetchCellDetails: async ({ dispatch, commit }, { cellBarcode, index }) => {
      console.log('in store:', cellBarcode);
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocv',
          query: `?query=cellbarcode=="${cellBarcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const cellBarcodeDetail = records;
        commit('setCellBarcodeDetails', { cellBarcode, cellBarcodeDetail, index });
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },

    saveBarcodeData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'barcodedata',
          payload,
        },
        { root: true },
      );
      return created;
    },

    saveAllCellBarcodeData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'moduleassemblycellscanning',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
