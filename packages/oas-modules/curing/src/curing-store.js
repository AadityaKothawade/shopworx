import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    error: false,
    shifts: [],
    lines: [],
    line: '',
    planCount: 0,
    curingPlans: [],
    selectedPlan: null,
    lastRefreshedAt: null,
  },
  mutations: {
    setLoading: set('loading'),
    setError: set('error'),
    setShifts: set('shifts'),
    setLines: set('lines'),
    setLine: set('line'),
    setPlanCount: set('planCount'),
    setCuringPlans: set('curingPlans'),
    setSelectedPlan: set('selectedPlan'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    fetchShifts: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'businesshours',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setShifts', records);
        return true;
      }
      return false;
    },

    fetchLines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'line',
        },
        { root: true },
      );
      if (records && records.length) {
        const lines = sortArray(records, 'linename')
          .map((r) => r.linename);
        commit('setLines', lines);
        return true;
      }
      return false;
    },

    fetchMetalStripRecords: async ({ dispatch }, metalstrip) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=metalstrip=="${metalstrip}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },

    fetchCuringPlans: async ({
      commit, dispatch, getters, rootState, state,
    }) => {
      commit('setLoading', true);
      commit('setError', false);
      const { line } = state;
      const { calendar: { businessTime: { date } } } = rootState;
      const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
      const [min, max] = getters.getDateRange([today, today]);
      // TODO: Auto populate asset id
      const assetid = 8;
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'planning',
          query: `?query=linename=="${line}"%26%26scheduledstart<${max}%26%26scheduledstart>${min}%26%26assetid==${assetid}%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
        },
        { root: true },
      );
      if (data && data.results) {
        commit('setCuringPlans', data.results.sort((a, b) => a.sortindex - b.sortindex));
        commit('setPlanCount', data.totalCount);
        commit('setError', false);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
      } else {
        commit('setCuringPlans', []);
        commit('setPlanCount', 0);
        commit('setError', true);
      }
      commit('setLoading', false);
    },

    fetchPlan: async ({ commit, dispatch }, planId) => {
      commit('setSelectedPlan', null);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=="${planId}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSelectedPlan', records[0]);
        return true;
      }
      commit('setSelectedPlan', null);
      return false;
    },

    updatePlan: async ({ dispatch, state, commit }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'planning',
          id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        const { selectedPlan } = state;
        commit('setSelectedPlan', {
          ...selectedPlan,
          ...payload,
        });
        return true;
      }
      return false;
    },

    createNewCycle: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'cycletime',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },

    updateCycle: async ({ dispatch }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'cycletime',
          id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        return true;
      }
      return false;
    },

    fetchLastCycle: async ({ dispatch }, { planid, metalstrip }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=planid=="${planid}"%26%26metalstrip=="${metalstrip}"%26%26cyclestatus=="inProgress"&pagenumber=1&pagesize=1&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length === 1) {
        return records[0];
      }
      return null;
    },
  },
  getters: {
    getDateRange: ({ shifts }) => ([start, end]) => {
      const [shift] = shifts.sort((a, b) => a.sortindex - b.sortindex);
      const [hr, min] = shift.starttime.split(':');
      const [sYear, sMonth, sDay] = start.split('-');
      const [eYear, eMonth, eDay] = end.split('-');
      const oneDayInMs = 86400000;
      return [
        new Date(
          sYear,
          sMonth - 1,
          sDay,
          parseInt(hr, 10),
          parseInt(min, 10),
          0,
        ).getTime(),
        new Date(
          eYear,
          eMonth - 1,
          eDay,
          parseInt(hr, 10),
          parseInt(min, 10),
          0,
        ).getTime() + oneDayInMs,
      ];
    },
  },
});
