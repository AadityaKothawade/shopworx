import { set } from '@shopworx/services/util/store.helper';
import elementsAndTags from './data/elements.js';

export default {
  namespaced: true,
  state: {
    customerLogos: [],
  },
  mutations: {
    setCustomerLogos: set('customeLogos'),
  },
  actions: {
    getElement: async ({ dispatch }) => {
      const element = await dispatch(
        'element/getElement',
        'customerlogo',
        { root: true },
      );
      return element;
    },
    createElementAndTags: async ({ dispatch }) => {
      const success = await dispatch(
        'element/createElementAndTags',
        elementsAndTags[0],
        { root: true },
      );
      console.log(success);
    },
    postFileData: async ({ commit, dispatch }, { siteId, filePayload }) => {
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'customerlogo',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        const downloadlink = await dispatch('fetchFilePathById', records.id);
        await dispatch('updateSiteDetails', { siteId, downloadlink });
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
    fetchFilePathById: async ({ dispatch }, id) => {
      const records = await dispatch(
        'element/getRecordById',
        {
          elementName: 'customerlogo',
          id,
        },
        { root: true },
      );
      if (records && records) {
        return records.downloadlink;
      }
      return false;
    },
    updateSiteDetails: async ({ dispatch }, { siteId, downloadlink }) => {
      const payload = {
        iconUrl: downloadlink,
      };
      const records = await dispatch(
        'site/updateSiteDetails',
        {
          siteId,
          payload,
        },
        { root: true },
      );
      if (records) {
        // console.log('SITE UPDATE', records);
        await dispatch('user/getMe', null, { root: true });
      }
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
    customerLogos: (state) => state.customerLogos,
  },
};
