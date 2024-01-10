/* eslint-disable import/no-unresolved */
import { set } from '@shopworx/services/util/store.helper';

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
  },
  actions: {
    fetchDispatchData: async ({ dispatch, commit }, batteryPackNumber) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pditesting',
          query: `?query=batterypackbarcode=="${batteryPackNumber}"%26&sortquery=createdtime==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        // const latestBarcode = records;
        // commit('setLatestBarcodes', latestBarcode[0]);
        // commit('setLoading', false);
        return records[0];
      }
      commit('setLoading', false);
      return [];
    },
    saveBatteryPackDiapcthData: async ({ dispatch, commit }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'dispatch',
          payload,
        },
        { root: true },
      );
      commit('setLoading', false);
      return created;
    },
    fetchDispatchRemark: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'dispatchremark',
        },
        { root: true },
      );
      commit('setLoading', false);
      return records;
    },
    updateBattryPackDispatchStatus: async ({ dispatch, commit }, payload) => {
      const records = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'pditesting',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setLoading', false);
        return true;
      }
      return false;
    },
  },
});
