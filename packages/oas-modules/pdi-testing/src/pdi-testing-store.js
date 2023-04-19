import { set } from '@shopworx/services/util/store.helper';
// import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    canmasters: [],
    pdiCanMaster: [],
    pdiCheckListMaster: [],
    pdiVisualCheckMaster: [],
    fileData: {},
    cantestresult: [],
    modulecellmaster: [],
  },
  mutations: {
    setLoading: set('loading'),
    setPdiCanMaster: set('pdiCanMaster'),
    setPdiVisualCheckMaster: set('pdiVisualCheckMaster'),
    setPdiCheckListMaster: set('pdiCheckListMaster'),
    setFileData: set('fileData'),
    setCantestresult: set('cantestresult'),
    setModulecellmaster: set('modulecellmaster'),
  },
  actions: {
    fetchCamsMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiCanMaster', []);
      console.log(linename);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdicanmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPdiCanMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchVisualCheckMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiVisualCheckMaster', []);
      console.log(linename);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdivisualcheckmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPdiVisualCheckMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchPDICHeckListMasters: async ({ dispatch, commit }, linename) => {
      commit('setLoading', true);
      commit('setPdiCheckListMaster', []);
      console.log(linename);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pdichecklistmaster',
          query: `?query=linename=="${linename}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPdiCheckListMaster', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchModulecellmaster: async ({ dispatch, commit }, { linename, customer, variant }) => {
      commit('setLoading', true);
      commit('setModulecellmaster', []);
      console.log(linename);
      console.log(customer);
      console.log(variant);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'modulecellmaster',
          query: '?query=linename=="Line 1"&&customer=="MG"&&variant=="ZS EV Exclusive"',
        },
        { root: true },
      );
      if (records && records.length) {
        // const sortByModuleOrder = _.chain(records)
        //   .sortBy('moduleorder')
        //   .value();
        // console.log(sortByModuleOrder);
        commit('setModulecellmaster', [
          {
            _id: '642c391ab4eaaa0c95992fa6',
            linename: 'Line 1',
            modulename: 'CAN TEST',
            numberofcells: 7,
            customer: 'MG',
            variant: 'ZS EV Exclusive',
            model: 'MG',
            assetid: 10,
            elementName: 'modulecellmaster',
            siteId: 229,
            elementId: 2958,
            customerId: 227,
            userId: 235,
            createdTimestamp: '04-04-2023:20:20:02',
            modifiedtimestamp: '07-04-2023:13:15:35',
            vircheckpoint: 2,
            questions: [
              'linename',
              'modulename',
              'numberofcells',
              'customer',
              'variant',
              'model',
              'vircheckpoint',
              'moduleorder',
              'virmaxvoltage',
              'virminvoltage',
            ],
            moduleorder: 4,
            virmaxvoltage: 4.0,
            virminvoltage: 3.0,
          },
          {
            _id: '642c391ab4eaaa0c95992fa7',
            linename: 'Line 1',
            modulename: 'Visual Check',
            numberofcells: 7,
            customer: 'MG',
            variant: 'ZS EV Exclusive',
            model: 'MG',
            assetid: 10,
            elementName: 'modulecellmaster',
            siteId: 229,
            elementId: 2958,
            customerId: 227,
            userId: 235,
            createdTimestamp: '04-04-2023:20:20:02',
            modifiedtimestamp: '07-04-2023:13:15:35',
            vircheckpoint: 2,
            questions: [
              'linename',
              'modulename',
              'numberofcells',
              'customer',
              'variant',
              'model',
              'vircheckpoint',
              'moduleorder',
              'virmaxvoltage',
              'virminvoltage',
            ],
            moduleorder: 5,
            virmaxvoltage: 4.0,
            virminvoltage: 3.0,
          },
          {
            _id: '642c391ab4eaaa0c95992fa8',
            linename: 'Line 1',
            modulename: 'Check List',
            numberofcells: 7,
            customer: 'MG',
            variant: 'ZS EV Exclusive',
            model: 'MG',
            assetid: 10,
            elementName: 'modulecellmaster',
            siteId: 229,
            elementId: 2958,
            customerId: 227,
            userId: 235,
            createdTimestamp: '04-04-2023:20:20:02',
            modifiedtimestamp: '07-04-2023:13:15:35',
            vircheckpoint: 2,
            questions: [
              'linename',
              'modulename',
              'numberofcells',
              'customer',
              'variant',
              'model',
              'vircheckpoint',
              'moduleorder',
              'virmaxvoltage',
              'virminvoltage',
            ],
            moduleorder: 3,
            virmaxvoltage: 4.0,
            virminvoltage: 3.0,
          },
          {
            _id: '642c391ab4eaaa0c95992fa9',
            linename: 'Line 1',
            modulename: 'NG Tracker',
            numberofcells: 7,
            customer: 'MG',
            variant: 'ZS EV Exclusive',
            model: 'MG',
            assetid: 10,
            elementName: 'modulecellmaster',
            siteId: 229,
            elementId: 2958,
            customerId: 227,
            userId: 235,
            createdTimestamp: '04-04-2023:20:20:02',
            modifiedtimestamp: '07-04-2023:13:15:35',
            vircheckpoint: 2,
            questions: [
              'linename',
              'modulename',
              'numberofcells',
              'customer',
              'variant',
              'model',
              'vircheckpoint',
              'moduleorder',
              'virmaxvoltage',
              'virminvoltage',
            ],
            moduleorder: 2,
            virmaxvoltage: 4.0,
            virminvoltage: 3.0,
          },
        ]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveEOLRecordsData: async ({ dispatch, commit }, { payload }) => {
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
  },
});
