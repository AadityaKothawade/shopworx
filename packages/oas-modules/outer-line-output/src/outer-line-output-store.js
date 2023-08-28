import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machines: [],
    lastRefreshedAt: null,
    previousOuterlineRecord: {},
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
    setPreviousOuterlineRecord: set('previousOuterlineRecord'),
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
    fetchPlans: async ({ dispatch, commit }) => {
      commit('setPlans', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: '?query=stagename=="Outer Input"%26%26materialdescription=="Outer"%28nextstagestatus=="scheduled"%7C%7Cnextstagestatus=="inProgress"%29&sortquery=createdTimestamp==1',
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
    fetchOuterLineOutput: async ({ dispatch }, { qrcode, stagename }) => {
      console.log('stagename', stagename, qrcode);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=semifinishedbarcode=="${encodeURIComponent(qrcode)}"%26%26stagename=="${stagename}"%26%26materialdescription=="Outer"&sortquery=createdTimestamp==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchProductionOuterOutput: async ({
      dispatch,
    }, { qrcode, stagename, materialdescription }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=semifinishedbarcode=="${encodeURIComponent(qrcode)}"%26%26stagename=="${stagename}"%26%26materialdescription=="${materialdescription}"&sortquery=createdTimestamp==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    saveOuterlineOutput: async ({ dispatch }, payload) => {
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
    updateOuterlineRecord: async ({ dispatch }, payload) => {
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
    fetchOuterlineByDetails: async ({ dispatch }, {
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
