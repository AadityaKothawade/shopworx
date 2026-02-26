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
    previousMachineStatus: {},
    sopImages: [],
    batteryPackMaster: [],
    latestBatteryPackBarcode: {},
    barcodeDefination: [],
    yearMaster: {},
    monthMaster: {},
    dayMaster: {},
    trayDetails: {},
  },
  mutations: {
    setLoading: set('loading'),
    setChildPartData: set('childpart'),
    setTorqueData: set('torque'),
    setPlanning: set('planning'),
    setPreviousMachineStatus: set('previousMachineStatus'),
    setSOPImages: set('sopImages'),
    setBatteryPackMaster: set('batteryPackMaster'),
    setLatestBatteryPackBarcode: set('latestBatteryPackBarcode'),
    setNewBatteryPackBarcode: set('newBatteryPackBarcode'),
    setBarcodeDefination: set('barcodeDefination'),
    setYearMaster: set('yearMaster'),
    setMonthMaster: set('monthMaster'),
    setDayMaster: set('dayMaster'),
    setTrayDetails: set('trayDetails'),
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
    checkPreviousMachineStatus: async ({ dispatch, commit }, {
      elementName, machinename, key, barcode, startdate,
    }) => {
      commit('setLoading', true);
      commit('setPreviousMachineStatus', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${startdate}&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      let result = { qualityresult: false };
      if (records && records.length) {
        if (records[0].qualityresult === 'OK' || records[0].qualityresult === 'BYPASS') {
          result = { ...records[0], ...result };
          result.qualityresult = true;
        }
        commit('setPreviousMachineStatus', result);
        commit('setLoading', false);
        return true;
      }
      commit('setPreviousMachineStatus', result);
      commit('setLoading', false);
      return false;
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
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26barcodetype=="Battery Pack"&sortquery=position==1`,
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
        commit('setBarcodeDefination', list);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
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

    fetchLatestBatteryPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setLatestBatteryPackBarcode', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackbarcodedata',
          query:
          `?query=linename=="${payload.linename}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLatestBatteryPackBarcode', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    createBatteryPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setNewBatteryPackBarcode', {});
      const records = await dispatch(
        'element/postRecord',
        {
          elementName: 'batterypackbarcodedata',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setNewBatteryPackBarcode', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    getCellScanningBarcodeData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query:
          `?query=${payload.key}=="${payload.packbarcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return records[0];
      }
      commit('setLoading', false);
      return false;
    },
    updateBarcodeData: async ({ dispatch, commit }, { payload, packbarcodestring }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'barcodedata',
          queryParam: `?query=packbarcodestring=="${packbarcodestring}"`,
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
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
    fetchTrayDetails: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setTrayDetails', {});
      const today = new Date();
      let dateFrom = today.setDate(today.getDate() - payload.dayThreshold);
      dateFrom = new Date(dateFrom);
      let month = dateFrom.getMonth() + 1;
      month = month < 10 ? `0${month}` : month;
      let date = dateFrom.getDate();
      date = date < 10 ? `0${date}` : date;
      const fullDate = +`${today.getFullYear()}${month}${date}`;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackassembly',
          query:
          `?query=traybarcode=="${payload.traybarcode}"%26%26date>=${fullDate}&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setTrayDetails', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
