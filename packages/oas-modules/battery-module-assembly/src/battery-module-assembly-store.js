import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    torque: [],
    planning: {},
    previousMachineStatus: {},
    sopImages: [],
    packBarcode: {},
  },
  mutations: {
    setLoading: set('loading'),
    setTorqueData: set('torque'),
    setPlanning: set('planning'),
    setPreviousMachineStatus: set('previousMachineStatus'),
    setSOPImages: set('sopImages'),
    setPackBarcode: set('packBarcode'),
  },
  actions: {
    fetchTorqueData: async ({ dispatch, commit }, { plan, modulename }) => {
      commit('setLoading', true);
      commit('setTorqueData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'torquemaster',
          query: `?query=machinename=="${plan.machinename}"%26%26model=="${plan.model}"%26%26modulename=="${modulename}"`,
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
          elementName: 'moduleassembly',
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
        if (records[0].qualityresult === 'OK' || records[0].status === 'complete' || records[0].status === 'inProgress' || records[0].qualityresult === 'BYPASS') {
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
    fetchPackBarcode: async ({ dispatch, commit }, modulebarcode) => {
      commit('setLoading', true);
      commit('setPackBarcode', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedata',
          query: `?query=modulebarcode=="${modulebarcode}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPackBarcode', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setPackBarcode', {});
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
  },
});
