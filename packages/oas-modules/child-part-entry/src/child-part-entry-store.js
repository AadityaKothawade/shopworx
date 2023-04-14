import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
    machineDetails: null,
    holdReasons: [],
    onHoldData: [],
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setHoldReasons: set('holdReasons'),
    setOnHoldData: set('onHoldData'),
  },
  actions: {
    fetchMachine: async ({ dispatch, commit, rootState }) => {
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
    fetchPreviousMachine: async ({ dispatch }, sequence) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=sequence==${sequence}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchChecklist: async ({ dispatch }, { mac, code }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistdata',
          query: `?query=machinename=="${mac}"%26%26productcode=="${code}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return true;
      }
      return false;
    },
    fetchHoldReasons: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'holdreasons',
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
    startPlan: async ({
      rootState,
      commit,
      dispatch,
    }, planId) => {
      // const { plans } = state;
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'planning',
          queryParam: `?query=planid=="${planId}"`,
          payload: {
            status: 'inProgress',
            actualstart: new Date(serverTime).getTime(),
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'PLAN_STARTED',
        }, {
          root: true,
        });
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_PLAN_STARTED',
        }, {
          root: true,
        });
      }
    },
    completePlan: async ({ rootState, commit, dispatch }, planId) => {
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'planning',
          queryParam: `?query=planid=="${planId}"`,
          payload: {
            status: 'complete',
            actualend: new Date(serverTime).getTime(),
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'PLAN_COMPLETE',
        }, {
          root: true,
        });
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'ERROR_PLAN_COMPLETE',
        }, {
          root: true,
        });
      }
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
    fetchOnHoldData: async ({ dispatch, commit, rootState }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'onhold',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${productCode}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setOnHoldData', records);
        return true;
      }
      return false;
    },
    fetchBomList: async ({ dispatch, rootState }, plan) => {
      const { selectedSubAsset } = rootState.helper;
      const { partname } = plan;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'bom',
          query: `?query=machinename=="${selectedSubAsset}"%26%26partname=="${encodeURI(partname)}"&sortquery=sequence==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchChildPart: async ({ dispatch, rootState }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'childparts',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${encodeURI(productCode)}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    createBulkRecords: async ({ dispatch }, { elementName, payload }) => {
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
    updateOnHoldRecordById: async ({ dispatch, commit, rootState }, { rec, ack }) => {
      const { serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'onhold',
          id: rec._id,
          payload: {
            status: 'complete',
            endtime: new Date(serverTime).getTime(),
            duration: (new Date(serverTime).getTime() - rec.starttime),
            acknowledgement: ack,
          },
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
  getters: {
  },
});
