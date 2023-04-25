import { set } from '@shopworx/services/util/store.helper';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    cellBarcodes: [],
    cellBarcodeMapping: {},
    latestBarcode: {},
    barcodedata: false,
    ocvModuleList: [],
    planningList: [],
    modulecellmaster: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCellBarcodes: set('cellBarcodes'),
    setLatestBarcodes: set('latestBarcode'),
    setBarcodedata: set('barcodedata'),
    setOcvModuleList: set('ocvModuleList'),
    setPlanningList: set('planningList'),
    setModulecellmaster: set('modulecellmaster'),
    setCellBarcodeDetails(state, { cellBarcode, cellBarcodeDetail, index }) {
      state.cellBarcodes[index - 1] = cellBarcodeDetail;
      state.cellBarcodeMapping[cellBarcode] = cellBarcodeDetail;
    },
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
        const latestBarcode = records;
        commit('setLatestBarcodes', latestBarcode[0]);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchInProgressPlanList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlanningList', []);
      let isStaus = false;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query:
          `?query=linename=="${payload.linename}"%26%26stationname=="${payload.stationname}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const planningList = records;
        commit('setPlanningList', planningList);
        commit('setLoading', false);
        isStaus = true;
      } else {
        // show alert popup to indicate user to start the Plan for this station/machine.
      }
      commit('setLoading', false);
      return isStaus;
    },
    fetchModulecellmaster: async ({ dispatch, commit }, { linename, customer, variant }) => {
      commit('setLoading', true);
      commit('setModulecellmaster', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'modulecellmaster',
          query: `?query=linename=="${linename}"%26%26customer=="${customer}"%26%26variant=="${variant}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortByModuleOrder = _.chain(records)
          .sortBy('moduleorder')
          .value();
        commit('setModulecellmaster', sortByModuleOrder);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveBarcodeData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'barcodedata',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setBarcodedata', records);
        commit('setLoading', false);
        return true;
      }
      return false;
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
