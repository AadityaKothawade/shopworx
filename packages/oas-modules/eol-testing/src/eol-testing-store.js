import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    canmasters: [],
    fileData: {},
    cantestresult: [],
    planning: {},
    previousMachineStatus: {},
  },
  mutations: {
    setLoading: set('loading'),
    setCanmasters: set('canmasters'),
    setFileData: set('fileData'),
    setCantestresult: set('cantestresult'),
    setPlanning: set('planning'),
    setPreviousMachineStatus: set('previousMachineStatus'),
  },
  actions: {
    fetchCamsMasters: async ({ dispatch, commit }) => {
      commit('setLoading', true);
      commit('setCanmasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'canmaster',
          query: '?query=isactive==true&sortquery=createdTimestamp==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCanmasters', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveEOLRecordsData: async ({ dispatch, commit }, { payload }) => {
      commit('setLoading', true);
      commit('setCantestresult', []);
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'cantestresult',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setCantestresult', records);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    postFileData: async ({ commit, dispatch }, { filePayload }) => {
      commit('setLoading', true);
      commit('setFileData', {});
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'canfiles',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        commit('setFileData', { id: records.id, 'Created At': records['Created At'] });
        commit('setLoading', false);
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_UPLOADING_FILE',
        }, {
          root: true,
        });
      }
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
    checkPreviousMachineStatus: async ({ dispatch, commit }, {
      elementName, machinename, key, barcode,
    }) => {
      commit('setLoading', true);
      commit('setPreviousMachineStatus', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"&sortquery=createdTimestamp==-1`,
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
  },
});
