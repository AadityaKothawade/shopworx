import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machineDetails: [],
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
  },
  actions: {
    fetchMachine: async ({ dispatch, commit, rootState }) => {
      commit('setMachineDetails', null);
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=machinename=="${selectedSubAsset}"%26%26linename=="${selectedAsset}"`,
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
      let [start, end] = state.dateRange;
      start = +start.split('-').join('');
      end = +end.split('-').join('');
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      let element = '';
      if (!query) {
        query = `?query=date>=${start}%26%26date<=${end}%26%26stagename=="${selectedSubAsset}"%26%26linename=="${selectedAsset}"&sortquery=productionorderno==1`;
      }
      if (selectedSubAsset === 'Packaging') {
        element = 'assemblyproduction';
      } else {
        element = 'production';
      }
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: `${element}`,
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        let arrayResult = [];
        if (selectedSubAsset === 'Packaging') {
          const uniqueArray = {};
          records.forEach((item) => {
            const {
              productionorderno,
              palletno,
              semifinishedbarcode,
            } = item;
            const key = `${productionorderno}-${palletno}-${semifinishedbarcode}`;
            if (!uniqueArray[key]) {
              // Convert the object values to an array to get the desired result
              item.producedquantity /= item.bomquantity;
              uniqueArray[key] = {
                ...item,
              };
            }
          });
          const uniqueArrayResult = Object.values(uniqueArray);
          commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
          commit('setPlans', uniqueArrayResult);
          arrayResult = uniqueArrayResult;
        } else {
          records.forEach((item) => {
            if (item.materialreceived > 0) {
              item.producedquantity = item.materialreceived;
            } else if (item.materialrecieved > 0) {
              item.producedquantity = item.materialrecieved;
            }
          });
          commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
          commit('setPlans', records);
          arrayResult = records;
        }
        return arrayResult;
      }
      return false;
    },
    fetchPlansByProductionOrderNo: async ({
      rootState,
      dispatch,
      commit,
    }, productionorderno) => {
      commit('setPlans', []);
      // TODO - default date selection, date format, query
      // const { dateRange } = state;
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${selectedSubAsset}"%26%26linename=="${selectedAsset}"%26%26producedquantity > 0&sortquery=productionorderno==1`,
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
    getMachineFilterd: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?query=generatebarcode==true',
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
  },
});
