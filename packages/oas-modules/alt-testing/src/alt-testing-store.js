import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    altMasters: [],
    altImages: [],
    altSaveMaster: [],
    planning: {},
    previousMachineStatus: {},
    torque: [],
  },
  mutations: {
    setLoading: set('loading'),
    setALTMasters: set('altMasters'),
    setALTImages: set('altImages'),
    setALTSaveMaster: set('altSaveMaster'),
    setPlanning: set('planning'),
    setPreviousMachineStatus: set('previousMachineStatus'),
    setTorqueData: set('torque'),
  },
  actions: {
    fetchALTMasters: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setALTMasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'alttestingmaster',
          query: `?query=model=="${payload.model}"&sortquery=serialno==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setALTMasters', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveALTTestingRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'alttesting',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setALTSaveMaster', payload);
        commit('setLoading', false);
        return true;
      }
      return false;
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
    fetchALTImagesLink: async ({ dispatch, commit }, batterypackbarcode) => {
      commit('setLoading', true);
      commit('setALTImages', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'altimages',
          query: `?query=batterypackbarcode=="${batterypackbarcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setALTImages', records);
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
    checkPreviousMachineStatus: async ({ dispatch, commit }, {
      elementName, machinename, key, barcode, startdate,
    }) => {
      commit('setLoading', true);
      commit('setPreviousMachineStatus', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${startdate}&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      let result = false;
      if (records && records.length) {
        if (records[0].qualityresult === 'OK' || records[0].qualityresult === 'BYPASS') {
          result = true;
        }
        commit('setPreviousMachineStatus', result);
        commit('setLoading', false);
        return true;
      }
      commit('setPreviousMachineStatus', result);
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
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26barcodetype=="Pack"%26%26name=="packno"&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLoading', false);
        return records[0].size;
      }
      commit('setLoading', false);
      return [];
    },
  },
});
