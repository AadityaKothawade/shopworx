import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    error: false,
    shifts: [],
    planCount: 0,
    carcassPlans: [],
    selectedPlan: null,
    lastRefreshedAt: null,
    machines: [],
    selectedMachine: null,
  },
  mutations: {
    setLoading: set('loading'),
    setError: set('error'),
    setShifts: set('shifts'),
    setPlanCount: set('planCount'),
    setCarcassPlans: set('carcassPlans'),
    setSelectedPlan: set('selectedPlan'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachines: set('machines'),
    setSelectedMachine: set('selectedMachine'),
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

    fetchMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
        },
        { root: true },
      );
      if (records && records.length) {
        const machines = sortArray(records, 'machinename').filter((a) => a.assetid === 6)
          .map((r) => r.machinename);
        commit('setMachines', machines);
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

    fetchRawMaterials: async ({ dispatch }, partnumber) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'rawmaterial',
          query: `?query=partnumber=="${partnumber}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },

    fetchLastCycle: async ({ dispatch }, planid) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=planid=="${planid}"&pagenumber=1&pagesize=1&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },

    fetchCarcassPlans: async ({
      commit, dispatch, getters, rootState, state,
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
          query: `?query=scheduledstart<${max}%26%26scheduledstart>=${min}%26%26assetid==${assetid}%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")%26sortquery=scheduledstart==1`,
        },
        { root: true },
      );
      if (data && data.results) {
        data.results.map(async (plan) => {
          // get shift based on scheduled start
          if (plan.scheduledstart >= min && plan.scheduledstart < min + state.shifts[0].duration) {
            plan.background = false;
          } else {
            plan.background = true;
          }
          if (plan.actualquantity && plan.actualstart) {
            const duration = (plan.plannedquantity - plan.actualquantity)
            * plan.stdcycletime * 60000;
            const actendtime = await HourService.getPlanEndTime(new Date().getTime(), duration);
            plan.actualend = actendtime.data.results;
          }
        });
        let carcassPlans = data.results.sort((a, b) => a.scheduledstart - b.scheduledstart);
        if (state.selectedMachine) {
          carcassPlans = carcassPlans.filter((m) => state.selectedMachine.includes(m.machinename));
        }
        commit('setCarcassPlans', carcassPlans);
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
