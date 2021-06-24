import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    substations: [],
    currentShift: null,
    currentTime: null,
    temperatureSeries: [],
    pressureSeries: [],
    speedSeries: [],
    rotation: 0,
  },
  mutations: {
    setSubstations: set('substations'),
    setCurrentShift: set('currentShift'),
    setCurrentTime: set('currentTime'),
    setTemperatureSeries: set('temperatureSeries'),
    setPressureSeries: set('pressureSeries'),
    setSpeedSeries: set('speedSeries'),
    setRotation: set('rotation'),
  },
  actions: {
    getSubstations: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'substation' },
        { root: true },
      );
      if (records) {
        let substations = sortArray(records, 'id');
        if (substations.length) {
          substations = substations.map((ss) => `process_${ss.id}`);
        }
        commit('setSubstations', substations);
        dispatch('getInitialData', 'process_substation-258');
        return true;
      }
      return false;
    },
    getInitialData: async ({ commit, dispatch }, sunstationID) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: sunstationID,
          query: '?sortquery=createdTimestamp==-1&pagenumber=1&pagesize=100',
        },
        { root: true },
      );
      if (records && records.length) {
        const temperatureSeries = [];
        const pressureSeries = [];
        const speedSeries = [];
        const rotation = +records[0].trigop105workstage;
        records.forEach((row) => {
          const time = row.createdTimestamp.substring(11, 19);
          temperatureSeries.unshift({
            time,
            value: +row.trigop105tankmatch,
          });
          pressureSeries.unshift({
            time,
            value: +row.trigop105tankheat,
          });
          speedSeries.unshift({
            time,
            value: +row.trigop105tankretract,
          });
        });
        commit('setTemperatureSeries', temperatureSeries);
        commit('setPressureSeries', pressureSeries);
        commit('setSpeedSeries', speedSeries);
        commit('setRotation', rotation);
      }
    },

    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },
  },
});
