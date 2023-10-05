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
    planning: {},
    modulecellmaster: [],
    productTypeMaster: {},
    modulecodeMaster: [],
    extensionMaster: [],
    yearMaster: {},
    monthMaster: {},
    dayMaster: {},
    batchMaster: {},
    moduleDefination: {},
    printModuleBarcodeList: [],
    lastScannedCell: {},
    latestPackBarcode: {},
  },
  mutations: {
    setLoading: set('loading'),
    setLatestBarcodes: set('latestBarcode'),
    setBarcodedata: set('barcodedata'),
    setPlanning: set('planning'),
    setModulecellmaster: set('modulecellmaster'),
    setProductTypeMaster: set('productTypeMaster'),
    setModulecodeMaster: set('modulecodeMaster'),
    setExtensionMaster: set('extensionMaster'),
    setYearMaster: set('yearMaster'),
    setMonthMaster: set('monthMaster'),
    setDayMaster: set('dayMaster'),
    setBatchMaster: set('batchMaster'),
    setModuleDefination: set('moduleDefination'),
    setPrintModuleBarcodeList: set('printModuleBarcodeList'),
    setLastScannedCell: set('lastScannedCell'),
    setLatestPackBarcode: set('latestPackBarcode'),
    setBatteryPackMaster: set('batteryPackMaster'),
    setCellBarcodeDetails(state, { cellBarcode, cellBarcodeDetail, index }) {
      state.cellBarcodes[index - 1] = cellBarcodeDetail;
      state.cellBarcodeMapping[cellBarcode] = cellBarcodeDetail;
    },
  },
  actions: {
    fetchCellDetails: async ({ dispatch, commit }, { cellBarcode, index, dayThreshold }) => {
      commit('setLoading', true);
      const today = new Date();
      let dateFrom = today.setDate(today.getDate() - dayThreshold);
      dateFrom = new Date(dateFrom);
      let month = dateFrom.getMonth() + 1;
      month = month < 10 ? `0${month}` : month;
      let date = dateFrom.getDate();
      date = date < 10 ? `0${date}` : date;
      const fullDate = +`${today.getFullYear()}${month}${date}`;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'ocv',
          query: `?query=cellbarcode=="${cellBarcode}"%26%26date>=${fullDate}&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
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
    fetchLatestScannedCell: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      let queryParam = `?query=linename=="${payload.linename}"%26%26status=="inProgress"%26%26date==${payload.date}&sortquery=createdTimestamp==-1`;
      if (payload.packbarcode) {
        queryParam = `?query=linename=="${payload.linename}"%26%26packbarcode=="${payload.packbarcode}"%26%26status=="inProgress"%26%26date==${payload.date}&sortquery=createdTimestamp==-1`;
      }
      const request = { tags: ['cellbarcode', 'gear'] };
      const records = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'moduleassemblycellscanning',
          queryParam,
          request,
        },
        { root: true },
      );
      if (records.results && records.results.length) {
        const latestBarcode = records.results;
        commit('setLastScannedCell', latestBarcode);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchLatestBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: `?query=linename=="${payload.linename}"%26%26moduledescription=="${payload.moduledescription}"%26%26date==${payload.date}&sortquery=createdtime==-1&pagenumber=1&pagesize=1`,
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
    fetchLatestPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: `?query=linename=="${payload.linename}"&sortquery=createdtime==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLatestPackBarcode', records[0]);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchPrintModuleBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPrintModuleBarcodeList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: `?query=linename=="${payload.linename}"%26%26packbarcodestring=="${payload.packbarcodestring}"%26%26date==${payload.date}&sortquery=createdtime==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPrintModuleBarcodeList', records);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchInProgressPlanList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlanning', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query:
          `?query=linename=="${payload.linename}"%26%26machinename=="${payload.machinename}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlanning', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchModulecellmaster: async ({ dispatch, commit }, { linename, customer, variant }) => {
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
        return true;
      }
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
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26(barcodetype=="Module"%7C%7Cbarcodetype=="Pack"%7C%7Cbarcodetype=="Cell")&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          if (!list[item.barcodetype]) {
            list[item.barcodetype] = [];
          }
          list[item.barcodetype].push(item.name);
        });
        commit('setModuleDefination', list);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchProductType: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'producttype',
          query: '?query=producttype=="Module"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1',

        },
        { root: true },
      );
      if (records && records.length) {
        commit('setProductTypeMaster', records[0]);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchModulecodeMaster: async ({ dispatch, commit }, moduledescription) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'modulecodemaster',
          query: `?query=moduledescription=="${moduledescription}"`,

        },
        { root: true },
      );
      if (records && records.length) {
        commit('setModulecodeMaster', records);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchExtensionMaster: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'extensionmaster',
          query: '',

        },
        { root: true },
      );
      if (records && records.length) {
        commit('setExtensionMaster', records);
        return records;
      }
      return [];
    },
    fetchYearmaster: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'yearcode',
          query: '',

        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          list[item.year] = item.yearcode;
        });
        commit('setYearMaster', list);
        return records;
      }
      return [];
    },
    fetchMonthMaster: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'monthcode',
          query: '',
        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          list[item.month] = item.monthcode;
        });
        commit('setMonthMaster', list);
        return records;
      }
      return [];
    },
    fetchDayMaster: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'daycode',
          query: '',

        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          list[item.day] = item.daycode;
        });
        commit('setDayMaster', list);
        return records;
      }
      return [];
    },
    fetchbatchMaster: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batchcode',
          query: '',

        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          list[item.batchno] = item.batchcode;
        });
        commit('setBatchMaster', list);
        return records;
      }
      return [];
    },
    updateInProgressBarcode: async ({ dispatch, commit }, packbarcodestring) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'barcodedata',
          queryParam: `?query=packbarcodestring=="${packbarcodestring}"%26%26status=="inProgress"`,
          payload: { status: 'complete' },
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    updateCellBarcodeStatus: async ({ dispatch, commit }, packbarcode) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'moduleassemblycellscanning',
          queryParam: `?query=packbarcode=="${packbarcode}"%26%26status=="inProgress"`,
          payload: { status: 'complete' },
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchBatteryPackMaster: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setBatteryPackMaster', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackbarcodemaster',
          query:
          `?query=linename=="${payload.linename}"&sortquery=firstpackno==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setBatteryPackMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
