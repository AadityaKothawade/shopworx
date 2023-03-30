import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellBarcodes: [],
    cellBarcodeMapping: {},
    latestBarcode: {},
  },
  mutations: {
    setLoading: set('loading'),
    setCellBarcodes: set('cellBarcodes'),
    setCellBarcodeDetails(state, { cellBarcode, cellBarcodeDetail, index }) {
      state.cellBarcodes[index - 1] = cellBarcodeDetail;
      state.cellBarcodeMapping[cellBarcode] = cellBarcodeDetail;
    },
    setLatestBarcodes: set('latestBarcode'),
  },
  actions: {
    fetchCellDetails: async ({ dispatch, commit }, { cellBarcode, index }) => {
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
        return records;
      }
      commit('setLoading', false);
      return [];
    },

    fetchLatestBarcode: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: '?sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1',
        },
        { root: true },
      );
      if (records && records.length) {
        const cellBarcodeDetail = records;
        // set latest barcode
        commit('setCellBarcodeDetails', cellBarcodeDetail[0]);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },

    saveBarcodeData: async ({ dispatch }, { payload }) => {
      console.log(payload);
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'barcodedata',
          payload,
        },
        { root: true },
      );
      console.log(created);
      return created;
    },

    saveAllCellBarcodeData: async ({ dispatch }, payload) => {
      console.log(payload);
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
