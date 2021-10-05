import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    substations: [],
    elements: [],
    selectedSubstation: null,
    currentShift: null,
    currentTime: null,
    line1Param: null,
    line2Param: null,
    line3Param: null,
    gaugeParam: null,
    line1Series: [],
    line2Series: [],
    line3Series: [],
    gauge: 0,
    line1Data: [],
    line2Data: [],
    line3Data: [],
    configured: false,
  },
  mutations: {
    setSubstations: set('substations'),
    setElements: set('elements'),
    setCurrentShift: set('currentShift'),
    setCurrentTime: set('currentTime'),
    setLine1Series: set('line1Series'),
    setLine2Series: set('line2Series'),
    setLine3Series: set('line3Series'),
    setGauge: set('gauge'),
    setLine1Param: set('line1Param'),
    setLine2Param: set('line2Param'),
    setLine3Param: set('line3Param'),
    setGaugeParam: set('gaugeParam'),
    setLine1Data: set('line1Data'),
    setLine2Data: set('line2Data'),
    setLine3Data: set('line3Data'),
    setSelectedSubstation: set('selectedSubstation'),
    setConfigured: set('configured'),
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
        await dispatch('getElements');
        return true;
      }
      return false;
    },

    getElements: async ({ commit, rootState, dispatch }) => {
      const { activeSite } = rootState.user;
      const elements = await dispatch(
        'element/getElementsBySite',
        activeSite,
        { root: true },
      );
      if (elements && elements.length) {
        const defaultElements = elements
          .filter((elem) => (elem.element.elementType === 'DEFAULT'
          && elem.element.elementName.includes('process')));
        commit('setElements', defaultElements);
      }
    },

    getInitialData: async ({ commit, dispatch, state }) => {
      const {
        line1Param,
        line2Param,
        line3Param,
        gaugeParam,
        selectedSubstation,
      } = state;
      commit('setLine1Series', []);
      commit('setLine2Series', []);
      commit('setLine3Series', []);
      commit('setGauge', 0);
      commit('setLine1Data', []);
      commit('setLine2Data', []);
      commit('setLine3Data', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: selectedSubstation,
          query: '?sortquery=createdTimestamp==-1&pagenumber=1&pagesize=100',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log(records);
        const line1Series = [];
        const line2Series = [];
        const line3Series = [];
        const gauge = +records[0][gaugeParam];
        records.forEach((row) => {
          const time = row.createdTimestamp.substring(11, 19);
          line1Series.unshift({
            time,
            value: +row[line1Param],
          });
          line2Series.unshift({
            time,
            value: +row[line2Param],
          });
          line3Series.unshift({
            time,
            value: +row[line3Param],
          });
        });
        console.log(line1Series);
        commit('setLine1Series', line1Series);
        commit('setLine2Series', line2Series);
        commit('setLine3Series', line3Series);
        commit('setGauge', gauge);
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
