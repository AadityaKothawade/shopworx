import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    stations: [],
    toolstatus: [],
    toolChangeRequest: [],
    toolChangePrepared: [],
    assetId: 0,
  },
  mutations: {
    setStations: set('stations'),
    setToolStatus: set('toolstatus'),
    setAssetId: set('assetid'),
    setToolChangeRequest: set('toolChangeRequest'),
    setToolChangePrepared: set('toolChangePrepared'),
  },
  actions: {
    getStations: async ({ dispatch, commit, state }, query) => {
      const { stations } = state;
      const localStations = await dispatch(
        'element/getRecords',
        {
          elementName: 'station',
          query,
        },
        { root: true },
      );
      if (stations.length) {
        commit('setAssetId', stations[0].assetid);
      }
      stations.push(...localStations);
      commit('setStations', stations);
      return true;
    },
    getToolChangePrepared: async ({ dispatch, commit, state }, query) => {
      const { toolChangePrepared } = state;
      const localToolStatus = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      toolChangePrepared.push(...localToolStatus);
      commit('setToolChangePrepared', toolChangePrepared);
      return true;
    },
    getToolChangeRequested: async ({ dispatch, commit, state }, query) => {
      const { toolChangeRequest } = state;
      const localToolStatus = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
          query,
        },
        { root: true },
      );
      toolChangeRequest.push(...localToolStatus);
      commit('setToolChangeRequest', toolChangeRequest);
      return true;
    },
  },
});
