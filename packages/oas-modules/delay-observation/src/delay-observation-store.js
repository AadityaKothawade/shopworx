import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
    machineDetails: null,
    holdReasons: [],
    onHoldData: [],
    productionChecklist: [],
    reworkReasons: [],
    qualityAndStoppage: [],
    downtimeReasons: [],
    // savedChecklist: [],
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setHoldReasons: set('holdReasons'),
    setOnHoldData: set('onHoldData'),
    setProductionChecklist: set('productionChecklist'),
    setReworkReasons: set('reworkReasons'),
    setQualityAndStoppage: set('qualityAndStoppage'),
    setDowntimeReasons: set('downtimeReasons'),
    // setSavedChecklist: set('savedChecklist'),
  },
  actions: {
    fetchMachine: async ({ dispatch, commit, rootState }) => {
      commit('setMachineDetails', null);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=machinename=="${selectedSubAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachineDetails', records[0]);
        return true;
      }
      return false;
    },
    fetchHoldReasons: async ({ dispatch, commit }, category) => {
      commit('setHoldReasons', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'holdreasons',
          query: `?query=category=="${category}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setHoldReasons', records);
        return true;
      }
      return false;
    },
    fetchPlans: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlans', []);
      const { key, value } = payload;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=${key}=="${value}"%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlans', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPlanById: async ({ dispatch, commit }, planId) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=="${planId}"`,
        },
        { root: true },
      );
      commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchOnHoldData: async ({ dispatch, commit, rootState }, { productCode, planId }) => {
      commit('setOnHoldData', []);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'onhold',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${productCode}"%26%26planid=="${planId}"%26%26(status=="inProgress"%7C%7Cstatus=="onHold")`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setOnHoldData', records);
        return true;
      }
      return false;
    },
    createRecord: async ({ dispatch }, { elementName, payload }) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      return created;
    },
    updateOnHoldRecordById: async ({ dispatch, commit, rootState }, { rec, ack, isHold }) => {
      await dispatch('helper/getServerTime', null, { root: true });
      const { serverTime } = rootState.helper;
      const payload = {
        status: 'complete',
        endtime: new Date(serverTime).getTime(),
        duration: (new Date(serverTime).getTime() - rec.starttime),
        acknowledgement: ack,
      };
      if (isHold) {
        payload.status = 'onHold';
      }
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'onhold',
          // eslint-disable-next-line no-underscore-dangle
          id: rec._id,
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordUpdated',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordUpdationError',
        }, {
          root: true,
        });
      }
      return records;
    },
  },
});
