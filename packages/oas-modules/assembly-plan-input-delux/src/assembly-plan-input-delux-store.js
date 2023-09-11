import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    defectReasons: [],
    plans: [],
    machineDetails: [],
    lastRefreshedAt: null,
  },
  mutations: {
    setDefectReasons: set('defectReasons'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setPlans: set('plans'),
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
    fetchProductionByDetails: async ({ dispatch }, {
      productionorderno, reservationnumber, fgcode, stagename,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno=="${productionorderno}"%26%26reservationnumber==${reservationnumber}%26%26fgcode=="${fgcode}"%26%26stagename=="${stagename}"`,
        },
        { root: true },
      );
      console.log('records', records);
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPackingDetails: async ({ dispatch }, {
      productionorderno, stagename,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'assemblyproduction',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"`,
        },
        { root: true },
      );
      console.log('records', records);
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPlans: async ({ dispatch, commit }) => {
      commit('setPlans', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: '?query=stagename=="Assembly"&sortquery=createdTimestamp==1',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log('RECO', records);
        const uniqueArray = {};
        records.forEach((item) => {
          const {
            productionorderno,
            reservationnumber,
            fgcode,
            producedquantity,
            rejectedquantity,
            balancequantity,
            requirementquantity,
            materialdescription,
          } = item;
          const key = `${productionorderno}-${reservationnumber}-${fgcode}`;
          if (uniqueArray[key]) {
            // If the combination already exists, add the quantity to the existing sum
            uniqueArray[key].rejectedquantity += rejectedquantity;
            uniqueArray[key].balancequantity += balancequantity;
            if (!uniqueArray[key].totalMaterialRequirementQuantities[materialdescription]) {
              uniqueArray[key].totalMaterialRequirementQuantities[materialdescription] = 0;
            }
            if (!uniqueArray[key].totalMaterialRequirementQuantities[materialdescription]) {
              uniqueArray[key].totalMaterialRequirementQuantities[materialdescription]
                += requirementquantity;
            }
            uniqueArray[key].requirementquantity = Object.values(
              uniqueArray[key].totalMaterialRequirementQuantities,
            ).reduce((sum, value) => sum + value, 0);
          } else {
            // If it's a new combination, create a new entry
            uniqueArray[key] = {
              ...item,
              totalMaterialRequirementQuantities: {},
              totalMaterialProducedQuantities: {},
            };
          }
          if (!uniqueArray[key].totalMaterialProducedQuantities[materialdescription]) {
            uniqueArray[key]
              .totalMaterialProducedQuantities[materialdescription] = 0;
          }
          console.log('log', uniqueArray[key].totalMaterialProducedQuantities);
          uniqueArray[key].totalMaterialProducedQuantities[materialdescription]
            += producedquantity;
          uniqueArray[key].producedquantity = Object.values(
            uniqueArray[key].totalMaterialProducedQuantities,
          ).reduce((sum, value) => sum + value, 0);
        });
        // Convert the object values to an array to get the desired result
        const uniqueArrayResult = Object.values(uniqueArray);
        console.log('uniqueArrayResult', uniqueArrayResult);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setPlans', uniqueArrayResult);
        return uniqueArrayResult;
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
    fetchProductionDetails: async ({ dispatch }, qrcode) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=semifinishedbarcode=="${qrcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    saveOuterLineOutput: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'outerlineoutput',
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
    fetchYearDetails: async ({ dispatch, rootState }, currentyear) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'year',
          query: `?query=assemblyyear==${currentyear}%26%26linename=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
    fetchMonthDetails: async ({ dispatch }, currentmonth) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'month',
          query: `?query=assemblymonth=="${currentmonth}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
    fetchLatestBarcode: async ({ dispatch, rootState }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'latestbarcode',
          query: `?query=linename=="${selectedAsset}"`,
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
