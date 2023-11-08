import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    checkmaster: [],
    planning: {},
    checkListData: [],
    submitedResult: [],
    previousMachineStatus: {},
    savedCheckListData: [],
    batteryPackMaster: [],
    latestBatteryPackBarcode: {},
    barcodeDefination: [],
    defectList: [],
    defectLoading: false,
  },
  mutations: {
    setDefectLoading: set('defectLoading'),
    setDefectList: set('defectList'),
    setLoading: set('loading'),
    setCheckmaster: set('checkmaster'),
    setPlanning: set('planning'),
    setCheckListData: set('checkListData'),
    setSubmitedResult: set('submitedResult'),
    setPreviousMachineStatus: set('previousMachineStatus'),
    setSavedCheckListData: set('savedCheckListData'),
    setBatteryPackMaster: set('batteryPackMaster'),
    setLatestBatteryPackBarcode: set('latestBatteryPackBarcode'),
    setNewBatteryPackBarcode: set('newBatteryPackBarcode'),
    setBarcodeDefination: set('barcodeDefination'),
  },
  actions: {
    fetchDefectdata: async ({ dispatch }, barcode) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'defectdata',
          query: `?query=barcode=="${barcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      // eslint-disable-next-line
      } else {
        return [];
      }
    },
    createDefect: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'defectdata',
          payload,
        },
        { root: true },
      );
      return created;
    },
    fetchDefects: async ({ dispatch, commit }, machinename) => {
      commit('setDefectLoading', true);
      commit('setDefectList', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'defects',
          query: `?query=machinename=="${machinename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDefectList', records);
        commit('setDefectLoading', false);
        return true;
      }
      commit('setDefectLoading', false);
      return false;
    },
    clearSavedCheckList: async ({ commit }) => {
      commit('setSavedCheckListData', []);
      commit('setSubmitedResult', []);
    },
    fetchCheckmaster: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setCheckmaster', []);
      const elementName = 'checklistmaster';
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${payload.machinename}"%26%26model=="${payload.model}"&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCheckmaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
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
        if (records[0].qualityresult === 'OK' || records[0].qualityresult === 'BYPASS') {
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
    async fetchQualityGateResult({ dispatch, commit }, {
      machinename, key, barcode, startdate,
    }) {
      commit('setLoading', true);
      commit('setSubmitedResult', []);
      const elementName = 'batterypackqualitygate';
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26${key}=="${barcode}"%26%26date>=${startdate}&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSubmitedResult', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    async fetchCheckListData({ dispatch, commit }, { machinename, barcode }) {
      commit('setLoading', true);
      commit('setSavedCheckListData', []);
      const elementName = 'checklistdata';
      const records = await dispatch(
        'element/getRecords',
        {
          elementName,
          query: `?query=machinename=="${machinename}"%26%26barcode=="${barcode}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSavedCheckListData', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    updateCheckList: async ({ dispatch, commit }, payload) => {
      const records = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'checklistdata',
          payload,
        },
        { root: true },
      );
      if (records) {
        console.log('update');
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    saveCheckList: async ({ dispatch, commit }, payload) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'checklistdata',
          payload,
        },
        { root: true },
      );
      if (records) {
        console.log('save');
        console.log(records);
        commit('setCheckListData', records);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    submitCheckmaster: async ({ dispatch, commit }, { payload }) => {
      const elementName = 'batterypackqualitygate';
      const records = await dispatch(
        'element/postRecord',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setCheckListData', records);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    updateCheckListStatusToSubmit: async ({ dispatch, commit },
      { machinename, savestatus, barcode }) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'checklistdata',
          queryParam: `?query=machinename=="${machinename}"%26%26barcode=="${barcode}"`,
          payload: { savestatus },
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
    fetchBarcodeDefination: async ({ dispatch, commit }, customer) => {
      commit('setLoading', true);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodedefination',
          query: `?query=customer=="${customer}"%26%26barcodetype=="Battery Pack"&sortquery=position==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const list = {};
        records.forEach((item) => {
          if (!list[item.barcodetype]) {
            list[item.barcodetype] = [];
          }
          list[item.barcodetype].push(item.name);
        });
        commit('setBarcodeDefination', list);
        commit('setLoading', false);
        return records;
      }
      commit('setLoading', false);
      return [];
    },
    fetchBatteryPackMaster: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setBatteryPackMaster', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackbarcodemaster',
          query:
          `?query=linename=="${payload.linename}"&sortquery=firstpackno==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setBatteryPackMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },

    fetchLatestBatteryPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setLatestBatteryPackBarcode', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'batterypackbarcodedata',
          query:
          `?query=linename=="${payload.linename}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setLatestBatteryPackBarcode', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    createBatteryPackBarcode: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setNewBatteryPackBarcode', {});
      const records = await dispatch(
        'element/postRecord',
        {
          elementName: 'batterypackbarcodedata',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setNewBatteryPackBarcode', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
  },
});
