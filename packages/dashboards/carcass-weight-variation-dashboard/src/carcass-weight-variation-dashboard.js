import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    error: false,
    cells: [],
    cell: '',
    parts: [],
    part: '',
    fetchCarcassPlans: [],
    machines: [],
    planCount: 0,
    selectedPlan: null,
    lastRefreshedAt: null,
    selectedTheme: null,
    themes: [
      'light',
      'dark',
    ],
  },
  mutations: {
    setLoading: set('loading'),
    setError: set('error'),
    setCells: set('cells'),
    setCell: set('cell'),
    setParts: set('parts'),
    setPart: set('part'),
    setMachine: set('machine'),
    setMachines: set('machines'),
    setCarcassPlans: set('carcassPlans'),
    setPlanCount: set('planCount'),
    setSelectedLine: set('SelectedLine'),
    setSelectedPlan: set('selectedPlan'),
    setSelectedTheme: set('selectedTheme'),
  },
  actions: {

    fetchCells: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cell',
        },
        { root: true },
      );
      if (records && records.length) {
        const cells = sortArray(records, 'cellname')
          .map((r) => r.cellname);
        commit('setCells', cells);
        return true;
      }
      return false;
    },

    fetchPart: async ({ commit, dispatch }, carcasscode) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'part',
          query: `?query=carcasscode=="${carcasscode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const parts = sortArray(records, 'carcasscode')
          .map((r) => r.carcasscode);
        commit('setParts', parts);
        return true;
      }
      return false;
    },
    fetchCarcassPlans: async ({
      commit, dispatch, getters, rootState,
    }) => {
      commit('setLoading', true);
      commit('setError', false);
      const { calendar: { businessTime: { date } } } = rootState;
      const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
      const [min, max] = getters.getDateRange([today, today]);
      // TODO: Auto populate asset id
      const assetid = 6;
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'planning',
          query: `?query=scheduledstart<${max}%26%26scheduledstart>${min}%26%26assetid==${assetid}%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")%26sortquery=scheduledstart==1`,
        },
        { root: true },
      );
      /* eslint-disable no-param-reassign */
      if (data && data.results) {
        data.results.map(async (plan) => {
          if (plan.actualquantity && plan.actualstart) {
            const duration = (plan.plannedquantity - plan.actualquantity)
            * plan.stdcycletime * 60000;
            const actendtime = await HourService.getPlanEndTime(new Date().getTime(), duration);
            plan.actualend = actendtime.data.results;
          }
        });
        commit('setCarcassPlans', data.results.sort((a, b) => a.sortindex - b.sortindex));
        commit('setPlanCount', data.totalCount);
        commit('setError', false);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
      } else {
        commit('setCarcassPlans', []);
        commit('setPlanCount', 0);
        commit('setError', true);
      }
      commit('setLoading', false);
    },
    /* eslint-disable no-param-reassign */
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

    fetchMachinePlans: async ({ dispatch }, { machinename, status = 'inProgress' }) => {
      const year = new Date().getFullYear();
      const month = new Date().getMonth();
      const day = new Date().getDate();
      const today = new Date(year, month, day).getTime();
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=machinename=="${machinename}"%26%26status=="${status}"%26%26actualstart>${today}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },
    fetchMachines: async ({ dispatch }, { cellname }) => {
      const assetid = 6;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=assetid==${assetid}%26%26cellname=="${cellname}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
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
  },
});
