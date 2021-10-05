import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    substations: [],
    selectedSubstation: null,
    selectedSSESubstation: null,
    currentShift: null,
    currentTime: null,
    temperatureSeries: [],
    pressureSeries: [],
    speedSeries: [],
    rotation: 0,
    newTemperatureData: [],
    newPressureData: [],
    newSpeedData: [],
  },
  mutations: {
    setSubstations: set('substations'),
    setCurrentShift: set('currentShift'),
    setCurrentTime: set('currentTime'),
    setTemperatureSeries: set('temperatureSeries'),
    setPressureSeries: set('pressureSeries'),
    setSpeedSeries: set('speedSeries'),
    setRotation: set('rotation'),
    setNewTemperatureData: set('newTemperatureData'),
    setNewPressureData: set('newPressureData'),
    setNewSpeedData: set('newSpeedData'),
    setSelectedSubstation: set('selectedSubstation'),
    setSelectedSSESubstation: set('selectedSSESubstation'),
  },
  actions: {
    getSubstations: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'substation' },
        { root: true },
      );
      if (records && records.length) {
        let substations = sortArray(records, 'id');
        substations = substations.map((ss) => ({
          text: ss.name,
          value: `process_${ss.id}`,
        }));
        commit('setSubstations', substations);
        commit('setSelectedSubstation', substations[0].value);
        commit('setSelectedSSESubstation', substations[0].value.split('_')[1]);
        // dispatch('getInitialData', 'process_substation-258');
        dispatch('getInitialData', substations[0]);
        return true;
      }
      return false;
    },
    getInitialData: async ({ commit, dispatch }, sunstationID) => {
      commit('setTemperatureSeries', []);
      commit('setPressureSeries', []);
      commit('setSpeedSeries', []);
      commit('setRotation', 0);

      commit('setNewTemperatureData', []);
      commit('setNewPressureData', []);
      commit('setNewSpeedData', []);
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
        const rotation = +records[0].rpm;
        records.forEach((row) => {
          const time = row.createdTimestamp.substring(11, 19);
          temperatureSeries.unshift({
            time,
            value: +row.temperature,
          });
          pressureSeries.unshift({
            time,
            value: +row.pressure,
          });
          speedSeries.unshift({
            time,
            value: +row.rpm,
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
