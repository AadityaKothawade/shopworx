import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machines: [],
    lastRefreshedAt: null,
    previousGrindingRecord: {},
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
    setPreviousGrindingRecord: set('previousGrindingRecord'),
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
    fetchProductionOrder: async ({ dispatch, commit }, {
      productionorderno,
      materialnumber,
      batchnumber,
      dispatchedquantity,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'productionstore',
          query: `?query=productionorderno==${productionorderno}%26%26materialnumber=="${materialnumber}"%26%26batchnumber=="${batchnumber}"%26%26dispatchedquantity==${dispatchedquantity}`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        return records;
      }
      return [];
    },
    getRecordsById: async ({ dispatch }, { elementName, id }) => {
      const records = await dispatch(
        'element/getRecordById',
        {
          elementName,
          id,
        },
        { root: true },
      );
      if (records) {
        return records;
      }
      return false;
    },
    fetchPlans: async ({ dispatch, commit }) => {
      commit('setPlans', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'productionstore',
          query: '?query=stagename=="Store"',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log('reco', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setPlans', records);
        return records;
      }
      return false;
    },
    fetchProductionGrinding: async ({ dispatch }, {
      productionorderno,
      materialnumber,
      batchnumber,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno==${productionorderno}%26%26materialnumber=="${materialnumber}"%26%26batchnumber=="${batchnumber}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    saveProductionGrinding: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'production',
          payload,
        },
        { root: true },
      );
      console.log('created', created);
      if (created && created.id) {
        return true;
      }
      return false;
    },
    updateStoreRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'productionstore',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updateGrindingRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'production',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    fetchGrindingByDetails: async ({ dispatch }, {
      productionorderno, batchnumber, materialnumber, stagename,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno==${productionorderno}%26%26batchnumber=="${batchnumber}"%26%26materialnumber=="${materialnumber}"%26%26stagename=="${stagename}"`,
        },
        { root: true },
      );
      console.log('records', records);
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchRejectionReasons: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'rejectionreasons',
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    createRejectionRecords: async ({ dispatch }, { payload, elementName }) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: `${elementName}`,
          payload,
        },
        { root: true },
      );
      if (created) {
        return true;
      }
      return false;
    },
  },
});
