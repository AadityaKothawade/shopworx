import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    childpart: [],
    torque: [],
    planning: {},
    sopImages: [],
    latestBarcode: {},
    latestPackBarcode: {},
    yearMaster: {},
    monthMaster: {},
    dayMaster: {},
    modulecodeMaster: [],
    productTypeMaster: {},
    batchMaster: {},
    extensionMaster: [],
    moduleDefination: {},
    barcodedata: false,
  },
  mutations: {
    setLoading: set('loading'),
    setChildPartData: set('childpart'),
    setTorqueData: set('torque'),
    setPlanning: set('planning'),
    setSOPImages: set('sopImages'),
    setLatestPackBarcode: set('latestPackBarcode'),
    setLatestBarcodes: set('latestBarcode'),
    setYearMaster: set('yearMaster'),
    setMonthMaster: set('monthMaster'),
    setDayMaster: set('dayMaster'),
    setModulecodeMaster: set('modulecodeMaster'),
    setProductTypeMaster: set('productTypeMaster'),
    setBatchMaster: set('batchMaster'),
    setExtensionMaster: set('extensionMaster'),
    setModuleDefination: set('moduleDefination'),
    setBarcodedata: set('barcodedata'),
    setBatteryPackMaster: set('batteryPackMaster'),
  },
  actions: {
    fetchChildPartData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setChildPartData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'bom',
          query: `?query=machinename=="${payload.machinename}"%26%26model=="${payload.model}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setChildPartData', sortBySequence);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchTorqueData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setTorqueData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'torquemaster',
          query: `?query=machinename=="${payload.machinename}"%26%26model=="${payload.model}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setTorqueData', sortBySequence);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveBatteryPackAssemblyData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'batterypackassembly',
          payload,
        },
        { root: true },
      );
      return created;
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
    saveBulkRecords: async ({ dispatch }, { payload, elementName }) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      return created;
    },
    saveAllTorqueData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'torquedata',
          payload,
        },
        { root: true },
      );
      return created;
    },
    fetchSOPLink: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setSOPImages', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'filemaster',
          query: `?query=machinename=="${payload.machinename}"&&partname=="${payload.model}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSOPImages', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    getImage: async (a, downloadLink) => {
      const { data } = await FileService.getInlineImage(downloadLink);
      return window.URL.createObjectURL(data);
    },
    //  fetchBatteryPackMaster action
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
    fetchProductType: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'producttype',
          query: '?query=producttype=="Tray"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1',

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
    fetchLatestPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'traybarcodedata',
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
    fetchLatestBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'traybarcodedata',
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
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26barcodetype=="Tray"&sortquery=position==1`,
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
    saveBarcodeData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'traybarcodedata',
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
  },
});
