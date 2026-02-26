import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machineDetails: [],
    filters: [],
    lastRefreshedAt: null,
    dateRange: [new Date(new Date().getTime() - (7 * 24 * 3600000)).toISOString().substr(0, 10),
      new Date().toISOString().substr(0, 10)],
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
    setDateRange: set('dateRange'),
    setFilters: set('filters'),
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
        return records[0];
      }
      return false;
    },
    createProductionOrder: async ({ dispatch }, { payload, elementName }) => {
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
    // TODO - Remove below function (Single fetch plan function can be used with query)
    fetchPlans: async ({
      state,
      rootState,
      dispatch,
      commit,
    }, query) => {
      commit('setPlans', []);
      // TODO - default date selection, date format, query
      // const { dateRange } = state;
      const { assetKey, selectedAsset } = rootState.helper;
      let [start, end] = state.dateRange;
      start = +start.split('-').join('');
      end = +end.split('-').join('');
      if (!query) {
        query = `?query=${assetKey}=="${selectedAsset}"%26%26scheduleddate>=${start}%26%26scheduleddate<=${end}&sortquery=productionorderno==1`;
      }
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'sapproductionorder',
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        records.forEach((element) => {
          if (element.planstatus === '') {
            element.planstatus = 'notStarted';
          }
        });
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setPlans', records);
        return records;
      }
      return false;
    },
    updateSapRecord: async ({ dispatch }, payload) => {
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
    // TODO - Remove below function (Single fetch plan function can be used with query)
    getSAPProductionOrderFilterd: async ({ dispatch }, { query }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'sapproductionorder',
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchLatestAssemblyRecord: async ({ rootState, dispatch }, productionorderno) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'assemblyproduction',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26stagename=="Packaging"%26%26productionorderno=="${productionorderno}"%26%26storagelocation!="9999"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      console.log('records', records);
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchLastPlanByIndex: async ({ dispatch, rootState }) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26stagename=="Assembly"%26%26planstatus=="notStarted"&sortquery=sortindex==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length === 1) {
        return records[0];
      }
      return null;
    },
    fetchAssemblyRecordbyPO: async ({ dispatch, rootState }, productionorderno) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26stagename=="Assembly"%7C%7Cstagename=="Grinding"%26%26productionorderno=="${productionorderno}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
  },
});
