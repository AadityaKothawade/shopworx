import { set } from '@shopworx/services/util/store.helper';
import FileService from '@shopworx/services/api/file.service';
import _ from 'underscore';

export default ({
  namespaced: true,
  state: {
    loading: false,
    altMasters: [],
    altImages: [],
    altSaveMaster: [],
    planning: {},
    torque: [],
  },
  mutations: {
    setLoading: set('loading'),
    setALTMasters: set('altMasters'),
    setALTImages: set('altImages'),
    setALTSaveMaster: set('altSaveMaster'),
    setPlanning: set('planning'),
    setTorqueData: set('torque'),
  },
  actions: {
    fetchALTMasters: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setALTMasters', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'alttestingmaster',
          query: `?query=linename=="${payload.linename}"&&batterypackbarcode==${payload.batterypackbarcode}`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setALTMasters', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveALTTestingRecordsData: async ({ dispatch, commit }, { payload }) => {
      const records = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'alttesting',
          payload,
        },
        { root: true },
      );
      if (records) {
        commit('setALTSaveMaster', payload);
        commit('setLoading', false);
        return true;
      }
      return false;
    },
    fetchInProgressPlanList: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlanning', {});
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query:
          `?query=linename=="${payload.linename}"%26%26machinename=="${payload.machinename}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlanning', records[0]);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchALTImagesLink: async ({ dispatch, commit }, batterypackbarcode) => {
      commit('setLoading', true);
      commit('setALTImages', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'altimages',
          query: `?query=batterypackbarcode=="${batterypackbarcode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setALTImages', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    getImage: async (a, downloadLink) => {
      const { data } = await FileService.getInlineImage(downloadLink);
      return window.URL.createObjectURL(data);
    },
    fetchTorqueData: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setTorqueData', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'torquemaster',
          query: `?query=machinename=="${payload}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const sortBySequence = _.chain(records)
          .sortBy('sequence')
          .value();
        commit('setTorqueData', sortBySequence);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    saveAllTorqueData: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'torquedata',
          payload,
        },
        { root: true },
      );
      return created;
    },
  },
});
