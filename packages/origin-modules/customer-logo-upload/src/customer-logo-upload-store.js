import { set } from '@shopworx/services/util/store.helper';

export default {
  namespaced: true,
  state: {
    customerLogos: [],
  },
  mutations: {
    setCustomerLogos: set('customeLogos'),
  },
  actions: {
    postFileData: async ({ commit, dispatch }, { fileName, filePayload }) => {
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'customerlogo',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        console.log('File Name', fileName);
        console.log('record', records);
        // dispatch('updateSiteTable', fileName);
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
  getters: {
    customerLogos: (state) => state.customerLogos,
  },
};
