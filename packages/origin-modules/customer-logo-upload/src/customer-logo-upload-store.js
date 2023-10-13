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
    postFileData: async ({ commit, dispatch }, { siteId, fileName, filePayload }) => {
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'customerlogo',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        await dispatch('updateSiteDetails', { siteId, fileName });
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
    updateSiteDetails: async ({ dispatch }, { siteId, fileName }) => {
      const payload = {
        iconUrl: fileName,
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
        console.log('SITE UPDATE', records);
      }
    },
  },
  getters: {
    customerLogos: (state) => state.customerLogos,
  },
};
