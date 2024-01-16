import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    planning: {},
  },
  mutations: {
    setLoading: set('loading'),
    setPlanning: set('planning'),
  },
  actions: {
    getImageData: async ({ dispatch }, query) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'altimages', query },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getFile: async (a, downloadLink) => {
      const { data } = await FileService.getInlineImage(downloadLink);
      if (data) {
        return window.URL.createObjectURL(data);
      }
      return '';
    },
  },
});
