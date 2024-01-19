/* eslint-disable import/no-unresolved */
import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    dispatchList: [],
  },
  mutations: {
    setLoading: set('loading'),
    setDispatchList: set('dispatchList'),
  },
  actions: {
    fetchDispatchData: async ({ dispatch, commit }, batteryPackNumber) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pditesting',
          query: `?query=batterypackbarcode=="${batteryPackNumber}"%26&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const res = records[0];
        // const latestBarcode = records;
        if (res.batterypackbarcode) {
          commit('setDispatchList', {
            // eslint-disable-next-line no-underscore-dangle
            id: res._id,
            batteryPackNumber: res.batterypackbarcode,
            qualityresult: res.qualityresult ?? '',
            customerName: res.customerId ?? '',
            modal: res.modal ?? '',
            dispatchstatus: res.dispatchstatus,
          });
        }
        commit('setLoading', false);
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
