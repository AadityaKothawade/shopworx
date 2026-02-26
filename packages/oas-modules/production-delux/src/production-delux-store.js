import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machineDetails: [],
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
      const { assetKey, selectedAsset, selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=machinename=="${selectedSubAsset}"%26%26${assetKey}=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachineDetails', records[0]);
        return true;
      }
      return false;
    },
    postSAPRecords: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postSAPRecord',
        {
          payload,
        },
        { root: true },
      );
      if (created) {
        return true;
      }
      return false;
    },
    fetchProductionOrder: async ({ dispatch, commit }, {
      productionorderno,
      materialnumber,
      batchnumber,
      dispatchedquantity,
      stagename,
      linename,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno=="${productionorderno}"%26%26materialnumber=="${materialnumber}"%26%26batchnumber=="${batchnumber}"%26%26materialrecieved==${dispatchedquantity}%26%26stagename=="${stagename}"%26%26linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        return records;
      }
      return [];
    },
    fetchProductionById: async ({ dispatch }, id) => {
      const records = await dispatch(
        'element/getRecordById',
        {
          elementName: 'production',
          id,
        },
        { root: true },
      );
      if (records) {
        return records;
      }
      return {};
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
    fetchNextMachine: async ({ rootState, dispatch }, sequence) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26sequence==${sequence}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    fetchPlans: async ({ dispatch, commit }, payload) => {
      commit('setPlans', []);
      const { key, value, stage } = payload;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=${key}=="${value}"%26%26stagename=="${stage}"%26%26%28planstatus=="notStarted"%7C%7Cplanstatus=="inProgress"%29`,
        },
        { root: true },
      );
      if (records && records.length) {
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
          query: `?query=productionorderno=="${productionorderno}"%26%26materialnumber=="${materialnumber}"%26%26batchnumber=="${batchnumber}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    saveProduction: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'production',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    updateStoreRecord: async ({ dispatch }, payload) => {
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
    updateRecord: async ({ dispatch }, payload) => {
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
    fetchProductionByDetails: async ({ dispatch }, {
      productionorderno, batchnumber, materialnumber, stagename, linename, materialrecieved,
      semifinishedbarcode,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno=="${productionorderno}"%26%26batchnumber=="${batchnumber}"%26%26materialnumber=="${materialnumber}"%26%26stagename=="${stagename}"%26%26materialrecieved==${materialrecieved}%26%26linename=="${linename}"%26%26semifinishedbarcode=="${semifinishedbarcode}"`,
        },
        { root: true },
      );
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
    completePlan: async ({ rootState, commit, dispatch }, planId) => {
      await dispatch('helper/getServerTime', null, { root: true });
      const { assetKey, selectedAsset, selectedSubAsset } = rootState.helper;
      const id = planId;
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'production',
          id,
          payload: {
            planstatus: 'complete',
            balancequantity: 0,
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
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset, stage: selectedSubAsset });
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
    fetchTechnicalDetails: async ({ rootState, dispatch }, {
      fgcode,
      elementName,
      materialdescription,
      stagename,
    }) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: `${elementName}`,
          query: `?query=${assetKey}=="${selectedAsset}"%26%26fgcode=="${fgcode}"%26%26stagename=="${stagename}"%26%26materialdescription=="${materialdescription}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    rollBackPlan: async ({ dispatch }, selectedItem) => {
      const {
        productionorderno,
        batchnumber,
        materialnumber,
        // linename,
        materialdescription,
      } = selectedItem;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'sapproductionorder',
          query: `?query=productionorderno=="${productionorderno}"%26%26batchnumber=="${batchnumber}"%26%26materialnumber=="${materialnumber}"%26%26materialdescription=="${materialdescription}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    deleteRecord: async ({ dispatch }, { id, name }) => {
      const deleteBomdetail = await dispatch(
        'element/deleteRecordById',
        {
          elementName: name,
          id,
        },
        { root: true },
      );
      return deleteBomdetail;
    },
    updateSAPRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'sapproductionorder',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    getSOPs: async ({ dispatch }, query) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'filemaster', query },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getFile: async ({ dispatch }, downloadLink) => {
      const records = await dispatch(
        'file/downloadMedia',
        downloadLink,
        { root: true },
      );
      if (records) {
        return window.URL.createObjectURL(records);
      }
      return false;
    },
  },
});
