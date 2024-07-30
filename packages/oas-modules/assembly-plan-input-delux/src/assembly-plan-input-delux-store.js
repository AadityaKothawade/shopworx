import { set } from '@shopworx/services/util/store.helper';

/* eslint-disable quote-props */
const code39Map = {
  '$A': '!',
  '$B': '"',
  '$C': '#',
  '$D': '$',
  '$E': '%',
  '$F': '&',
  '$G': "'",
  '$H': '(',
  '$I': ')',
  '$J': '*',
  '$K': '+',
  '$L': ',',
  '$M': '-',
  '$N': '.',
  '$O': '/',
  '$P': '0',
  '$Q': '1',
  '$R': '2',
  '$S': '3',
  '$T': '4',
  '$U': '5',
  '$V': '6',
  '$W': '7',
  '$X': '8',
  '$Y': '9',
  '$Z': ':',
  '%A': ';',
  '%B': '<',
  '%C': '=',
  '%D': '>',
  '%E': '?',
  '/A': '@',
  '/B': 'A',
  '/C': 'B',
  '/D': 'C',
  '/E': 'D',
  '/F': 'E',
  '/G': 'F',
  '/H': 'G',
  '/I': 'H',
  '/J': 'I',
  '/K': 'J',
  '/L': 'K',
  '/M': 'L',
  '/N': 'M',
  '/O': 'N',
  '/P': 'O',
  '/Q': 'P',
  '/R': 'Q',
  '/S': 'R',
  '/T': 'S',
  '/U': 'T',
  '/V': 'U',
  '/W': 'V',
  '/X': 'W',
  '/Y': 'X',
  '/Z': 'Y',
  '%F': '[',
  '%G': '\\',
  '%H': ']',
  '%I': '^',
  '%J': '_',
  '+A': 'a',
  '+B': 'b',
  '+C': 'c',
  '+D': 'd',
  '+E': 'e',
  '+F': 'f',
  '+G': 'g',
  '+H': 'h',
  '+I': 'i',
  '+J': 'j',
  '+K': 'k',
  '+L': 'l',
  '+M': 'm',
  '+N': 'n',
  '+O': 'o',
  '+P': 'p',
  '+Q': 'q',
  '+R': 'r',
  '+S': 's',
  '+T': 't',
  '+U': 'u',
  '+V': 'v',
  '+W': 'w',
  '+X': 'x',
  '+Y': 'y',
  '%K': '{',
  '%L': '|',
  '%M': '}',
  '%N': '~',
};
/* eslint-enable quote-props */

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
    fetchProductionByDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=productionorderno=="${productionorderno}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26stagename=="${stagename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPackingDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'assemblyproduction',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
    fetchSAPData: async ({ dispatch }, productionorderno) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'sapproductionorder',
          query: `?query=productionorderno=="${productionorderno}"`,
        },
        { root: true },
      );
      if (records && records.length) {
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
    fetchPackingDetailsByBatchcode: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename, batchcode,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'assemblyproduction',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26semifinishedbarcode=="${batchcode}"%26%26linename=="${selectedAsset}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPreviousMarkingDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename, planstatus,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'markingdetails',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26planstatus=="${planstatus}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchBatchcodewiseMarkDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, batchcode,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'markingdetails',
          query: `?query=productionorderno=="${productionorderno}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26barcode=="${batchcode}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPrevSingleMark: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'markingdetails',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchPreviousPrintedDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'packingboxstickers',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchScannedDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode, stagename,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'scanneddetails',
          query: `?query=productionorderno=="${productionorderno}"%26%26stagename=="${stagename}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchFGCodeDetails: async ({ dispatch, rootState }, {
      productionorderno, fgcode,
    }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'fgcodedetails',
          query: `?query=productionorderno=="${productionorderno}"%26%26fgcode=="${fgcode}"%26%26linename=="${selectedAsset}"%26%26planstatus=="notStarted"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    updateRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'production',
          payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updatePreviousMarkingRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'markingdetails',
          payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updatePreviousScanningRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'scanneddetails',
          payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updatePreviousFGCodeRecord: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateMultipleRecords',
        {
          elementName: 'fgcodedetails',
          payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updateRecordById: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'latestbarcode',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updatePrevMarkById: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'markingdetails',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updatePrevPackInfo: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'packinginformation',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    updateMarkingOutputById: async ({ dispatch }, payload) => {
      const putParameter = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'markingoutput',
          id: payload.id,
          payload: payload.payload,
        },
        { root: true },
      );
      return putParameter;
    },
    fetchPlans: async ({
      state,
      dispatch,
      rootState,
      commit,
    }) => {
      commit('setPlans', []);
      const { assetKey, selectedAsset } = rootState.helper;
      let [start, end] = state.dateRange;
      start = +start.split('-').join('');
      end = +end.split('-').join('');
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'production',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26stagename=="Assembly"%26%26planstatus=="notStarted"%26%26scheduleddate>=${start}%26%26scheduleddate<=${end}&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const uniqueArray = {};
        records.forEach((item) => {
          const {
            productionorderno,
            fgcode,
            producedfgquantity,
            // rejectedfgquantity,
            balancefgquantity,
            batchtype,
          } = item;
          const key = `${productionorderno}-${batchtype}-${fgcode}`;
          if (uniqueArray[key]) {
            // If the combination already exists, add the quantity to the existing sum
            // uniqueArray[key].rejectedfgquantity = uniqueArray[key].rejectedfgquantity !== 0
            //   ? parseInt(rejectedfgquantity, 10) : 0;
            uniqueArray[key].producedfgquantity = producedfgquantity !== 0
              ? parseFloat(producedfgquantity, 10) : 0;
            uniqueArray[key].balancefgquantity = balancefgquantity !== 0
              ? parseFloat(balancefgquantity, 10) : 0;
          } else {
            // If it's a new combination, create a new entry
            uniqueArray[key] = {
              ...item,
              totalMaterialRequirementQuantities: {},
              totalMaterialProducedQuantities: {},
            };
          }
        });
        // Convert the object values to an array to get the desired result
        const uniqueArrayResult = Object.values(uniqueArray);
        const filteredList = uniqueArrayResult.filter((obj) => obj.balancefgquantity > 0);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setPlans', filteredList);
        return filteredList;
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
    savePackagingRecord: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'assemblyproduction',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    saveMarkingRecord: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'markingoutput',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    saveFGCodeRecord: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'fgcodedetails',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    savePackingInfo: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'packinginformation',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    createBulkRecords: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'assemblyproduction',
          payload,
        },
        { root: true },
      );
      if (created) {
        return true;
      }
      return false;
    },
    createPackingBoxRecords: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'packingboxstickers',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },
    createScannedRecords: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'scanneddetails',
          payload,
        },
        { root: true },
      );
      if (created) {
        return true;
      }
      return false;
    },
    createPackRecords: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'markingdetails',
          payload,
        },
        { root: true },
      );
      if (created) {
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
    fetchBarcodeLocation: async ({ dispatch, rootState }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'barcodelocation',
          query: `?query=linename=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
    fetchMaterialtoMaterial: async ({ dispatch }, fgcode) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'materialtomaterial',
          query: `?query=fromfgcode=="${fgcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchStorageLocation: async ({ dispatch, rootState }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'storagelocation',
          query: `?query=linename=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return [];
    },
    fetchMarkingDetails: async ({ dispatch, rootState }, productionorderno) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'markinginput',
          query: `?query=linename=="${selectedAsset}"%26%26productionorderno=="${productionorderno}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return {};
    },
    fetchLineMarkingDetails: async ({ dispatch, rootState }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'linemarkingmachinemapping',
          query: `?query=linename=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return {};
    },
    fetchAllLineMarkingDetails: async ({ dispatch, rootState }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'linemarkingmachinemapping',
          query: `?query=linename=="${selectedAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return {};
    },
    fetchPackingInfo: async ({ dispatch, rootState }, { productionorderno, batchcode }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'packinginformation',
          query: `?query=linename=="${selectedAsset}"%26%26productionorderno=="${productionorderno}"%26%26barcode=="${batchcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return {};
    },
    fetchMarkingOutputDetails: async ({ dispatch, rootState },
      { markingmachinename, productionorderno, markingstatus }) => {
      const { selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'markingoutput',
          query: `?query=linename=="${selectedAsset}"%26%26markingmachinename=="${markingmachinename}"%26%26productionorderno=="${productionorderno}"%26%26marking_status=="${markingstatus}"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return {};
    },
    fetchTechnicalDetails: async ({ rootState, dispatch }, { fgcode, elementName, stagename }) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: `${elementName}`,
          query: `?query=${assetKey}=="${selectedAsset}"%26%26fgcode=="${fgcode}"%26%26stagename=="${stagename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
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
  getters: {
    toCode39FullASCII: () => (str) => str.split('').map((char) => {
      const foundCode = Object.entries(code39Map).find(([symbol]) => char === symbol);
      return foundCode ? foundCode[0] : char;
    }).join(''),
  },
});
