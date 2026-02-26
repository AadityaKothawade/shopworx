import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    headersAll: [],
    machineDetails: [],
    headersPackaging: [
      {
        text: 'Batch Code',
        value: 'semifinishedbarcode',
        sortable: true,
        width: '15%',
      },
      {
        text: 'Production Order No',
        value: 'productionorderno',
        sortable: true,
        width: '15%',
      },
      {
        text: 'FG Code',
        value: 'fgcode',
        sortable: false,
        width: '10%',
      },
      {
        text: 'FG Quantity',
        value: 'fgquantity',
        sortable: false,
        width: '10%',
      },
      {
        text: 'Produced Quantity',
        value: 'producedquantity',
        sortable: false,
        width: '15%',
      },
      {
        text: 'FG Description',
        value: 'fgdescription',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Scheduled Date',
        value: 'scheduleddate',
        sortable: false,
        width: '15%',
      },
      {
        text: '',
        value: 'actions',
        sortable: false,
      },
    ],
    headersAssembly: [
      {
        text: 'Production Order No',
        value: 'productionorderno',
        sortable: true,
        width: '15%',
      },
      {
        text: 'Reservation No',
        value: 'reservationnumber',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Batch No',
        value: 'batchnumber',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Material No',
        value: 'materialnumber',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Material Description',
        value: 'standarddescription',
        sortable: false,
        width: '15%',
      },
      {
        text: 'BOM Quantity',
        value: 'bomquantity',
        sortable: false,
        width: '5%',
      },
      {
        text: 'FG Quantity',
        value: 'fgquantity',
        sortable: false,
        width: '10%',
      },
      {
        text: 'Total Quantity',
        value: 'requirementquantity',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Produced Quantity',
        value: 'producedquantity',
        sortable: false,
        width: '15%',
      },
      {
        text: 'Scheduled Date',
        value: 'scheduleddate',
        sortable: false,
        width: '15%',
      },
      {
        text: '',
        value: 'actions',
        sortable: false,
      },
    ],
    lastRefreshedAt: null,
    dateRange: [new Date(new Date().getTime() - (7 * 24 * 3600000)).toISOString().substr(0, 10),
      new Date().toISOString().substr(0, 10)],
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
    setHeadersAll: set('headersAll'),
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
      commit('setHeadersAll', []);
      // TODO - default date selection, date format, query
      // const { dateRange } = state;
      let [start, end] = state.dateRange;
      start = +start.split('-').join('');
      end = +end.split('-').join('');
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      let element = '';
      let headersAll = [];
      if (!query) {
        query = `?query=date>=${start}%26%26date<=${end}%26%26stagename=="${selectedSubAsset}"%26%26linename=="${selectedAsset}"&sortquery=productionorderno==1`;
      }
      if (selectedSubAsset === 'Packaging') {
        element = 'assemblyproduction';
        headersAll = state.headersPackaging;
      } else {
        element = 'production';
        headersAll = state.headersAssembly;
      }
      commit('setHeadersAll', headersAll);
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
          // console.log('uniqueArrayResult', uniqueArrayResult);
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
      state,
      rootState,
      dispatch,
      commit,
    }, { productionorderno, machinename }) => {
      commit('setPlans', []);
      commit('setHeadersAll', []);
      // TODO - default date selection, date format, query
      // const { dateRange } = state;
      console.log('machinename', machinename);
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      if (machinename !== 'Packaging') {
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
          commit('setHeadersAll', state.headersAssembly);
          commit('setPlans', records);
          return records;
        }
      } else {
        const records = await dispatch(
          'element/getRecords',
          {
            elementName: 'assemblyproduction',
            query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${selectedSubAsset}"%26%26linename=="${selectedAsset}"%26%26producedquantity > 0&sortquery=productionorderno==1`,
          },
          { root: true },
        );
        if (records && records.length) {
          commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
          commit('setHeadersAll', state.headersPackaging);
          commit('setPlans', records);
          return records;
        }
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
