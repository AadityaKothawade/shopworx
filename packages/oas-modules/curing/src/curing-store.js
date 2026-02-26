import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    error: false,
    shifts: [],
    lines: [],
    molds: [],
    line: '',
    duration: 0,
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
    setMolds: set('molds'),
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

    fetchMolds: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'mold',
        },
        { root: true },
      );
      if (records && records.length) {
        const molds = sortArray(records, 'moldnumber');
        commit('setMolds', molds);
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
    fetchFromMissingStripNumber: async ({ dispatch }, metalstrip) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'missingserialnumber',
          query: `?query=metalstrip=="${metalstrip}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchCuringSummary: async ({ dispatch }, metalstrip) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'curingsummary',
          query: `?query=metalstrip=="${metalstrip}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return true;
      }
      return false;
    },

    updategtscrap: async ({ dispatch }, { id, payload }) => {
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
          query: `?query=linename=="${line}"%26%26scheduledstart<${max}%26%26scheduledstart>=${min}%26%26assetid==${assetid}%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")%26sortquery=scheduledstart==1`,
        },
        { root: true },
      );
      if (data && data.results) {
        let plans = data.results
          .sort((a, b) => a.sortindex - b.sortindex);
        plans = plans
          .map(async (p) => {
            const { status } = p;
            let curingremainingtime = 0;
            let handlingremainingtime = 0;
            let actualend = null;
            let lastcycleend = null;
            if (status === 'notStarted') {
              curingremainingtime = p.curingtime;
              handlingremainingtime = p.handlingtime;
            } else if (status === 'inProgress') {
              const elapsedTime = new Date().getTime() - p.lastcyclestart;
              curingremainingtime = p.curingtime - Math.ceil(elapsedTime / 60000);
              handlingremainingtime = (p.curingtime + p.handlingtime)
                - Math.ceil(elapsedTime / 60000);
              lastcycleend = p.lastcyclestart + p.curingtime * 60000;
            }
            const gtinventory = await dispatch(
              'getPartInventory',
              p.gtcode,
            );
            if (p.actualquantity && p.actualstart) {
              const duration = (p.plannedquantity - p.actualquantity)
              * (p.curingtime + p.handlingtime) * 60000;
              const actendtime = await HourService.getPlanEndTime(new Date().getTime(), duration);
              actualend = actendtime.data.results;
            }
            return {
              ...p,
              gtReady: gtinventory && gtinventory > 0 ? 'YES' : 'NO',
              remainingquantity: p.plannedquantity - (p.actualquantity || 0),
              curingremainingtime,
              handlingremainingtime,
              actualend,
              lastcycleend,
            };
          });
        plans = await Promise.all(plans);
        plans = plans
          .sort((a, b) => {
            const aParts = a.machinename.split('-');
            const bParts = b.machinename.split('-');
            const aNum = parseInt(aParts[aParts.length - 1], 10);
            const bNum = parseInt(bParts[bParts.length - 1], 10);
            return aNum - bNum;
          })
          .sort((a, b) => {
            if (a.machinename === b.machinename) {
              return a.curingremainingtime - b.curingremainingtime;
            }
            return a.handlingremainingtime - b.handlingremainingtime;
          });
        if (plans.actualquantity && plans.actualstart) {
          const duration = (plans.plannedquantity - plans.actualquantity)
          * plans.stdcycletime * 60000;
          const actendtime = await HourService.getPlanEndTime(new Date().getTime(), duration);
          plans.actualend = actendtime.data.results;
        }
        commit('setCuringPlans', plans);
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

    getPartInventory: async ({ dispatch }, gtcode) => {
      let qty = 0;
      const parts = await dispatch(
        'element/getRecords',
        {
          elementName: 'part',
          query: `?query=gtcode=="${gtcode}"`,
        },
        { root: true },
      );
      if (parts && parts.length) {
        const [part] = parts;
        qty = part.gtinventory || 0;
      }
      return qty;
    },

    fetchPlan: async ({ commit, dispatch }, planId) => {
      // commit('setSelectedPlan', null);
      const assetid = 8;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=="${planId}"%26%26assetid==${assetid}`,
        },
        { root: true },
      );
      if (records && records.length) {
        const [plan] = records;
        const { status } = plan;
        let curingremainingtime = 0;
        let handlingremainingtime = 0;
        if (status === 'notStarted') {
          curingremainingtime = plan.curingtime;
          handlingremainingtime = plan.handlingtime;
        } else if (status === 'inProgress') {
          const elapsedTime = new Date().getTime() - plan.lastcyclestart;
          curingremainingtime = plan.curingtime - Math.ceil(elapsedTime / 60000);
          handlingremainingtime = (plan.curingtime + plan.handlingtime)
            - Math.ceil(elapsedTime / 60000);
          let actualQuantity = 0;
          const calculatedActual = elapsedTime / ((plan.curingtime + plan.handlingtime) * 60000);
          actualQuantity = plan.actualquantity - 1 + calculatedActual;
          if (actualQuantity >= plan.actualquantity) {
            plan.actualquantity = Math.round((plan.actualquantity + Number.EPSILON) * 100) / 100;
          } else {
            plan.actualquantity = Math.round((actualQuantity + Number.EPSILON) * 100) / 100;
          }
        }
        const gtinventory = await dispatch(
          'getPartInventory',
          plan.gtcode,
        );
        plan.gtinventory = gtinventory;
        plan.remainingquantity = plan.plannedquantity - (plan.actualquantity || 0);
        plan.curingremainingtime = curingremainingtime;
        plan.handlingremainingtime = handlingremainingtime;
        commit('setSelectedPlan', plan);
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

    updateTreadPlan: async ({ dispatch }, { query, payload }) => {
      const created = await dispatch(
        'element/upsertElementRecordsByQuery',
        {
          elementName: 'planning',
          payload,
          query,
        },
        { root: true },
      );
      if (created && created.id) {
        const plan = await dispatch(
          'fetchPlanById',
          created.id,
        );
        return plan;
      }
      return false;
    },

    fetchPart: async ({ dispatch }, partnumber) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'part',
          query: `?query=partnumber=="${partnumber}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },

    updateGTInventory: async ({ dispatch }, { gtcode, payload }) => {
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'part',
          queryParam: `?query=gtcode=="${gtcode}"`,
          payload,
        },
        { root: true },
      );
      if (records) {
        return true;
      }
      return false;
    },

    updatePart: async ({ dispatch }, { partnumber, payload }) => {
      const part = await dispatch(
        'fetchPart',
        partnumber,
      );
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'part',
          // eslint-disable-next-line
          id: part._id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        return true;
      }
      return false;
    },

    createPlan: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'planning',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        const plan = await dispatch(
          'fetchPlanById',
          created.id,
        );
        return plan;
      }
      return false;
    },

    fetchPlanById: async ({ dispatch }, id) => {
      const plan = await dispatch(
        'element/getRecordById',
        {
          elementName: 'planning',
          id,
        },
        { root: true },
      );
      return plan;
    },

    fetchTreadPlan: async ({ dispatch }, curingPlanId) => {
      const plan = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=curingplan=="${curingPlanId}"`,
        },
        { root: true },
      );
      if (plan && plan.length) {
        return plan[0];
      }
      return null;
    },

    fetchPendingMachinePlans: async ({
      dispatch, state, rootState, getters,
    }, { machinename, planid }) => {
      const { line } = state;
      const { calendar: { businessTime: { date } } } = rootState;
      const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
      const [min, max] = getters.getDateRange([today, today]);
      // TODO: Auto populate asset id
      const assetid = 8;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=linename=="${line}"%26%26scheduledstart<${max}%26%26scheduledstart>=${min}%26%26assetid==${assetid}%26%26machinename=="${machinename}"%26%26status=="notStarted"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const plans = await Promise.all(records.map(async (r) => {
          const treadPlan = await dispatch('fetchTreadPlan', r.planid);
          return {
            ...r,
            requestedtime: treadPlan?.requestedtime,
          };
        }));
        return plans
          .filter((p) => p.planid !== planid)
          .sort((a, b) => a.sortindex - b.sortindex);
      }
      return [];
    },

    createNewCycle: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'curingsummary',
          payload,
        },
        { root: true },
      );
      if (created && created.id) {
        return true;
      }
      return false;
    },

    updateCycle: async ({ dispatch }, { planId, payload }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'curingsummary',
          query: `?query=planid=="${planId}"&pagenumber=1&pagesize=1&sortquery=createdTimestamp==-1`,
          payload,
        },
        { root: true },
      );
      if (records && records.length === 1) {
        const { _id: id } = records[0];
        const updated = await dispatch(
          'element/updateRecordById',
          {
            elementName: 'curingsummary',
            id,
            payload,
          },
          { root: true },
        );
        return updated;
      }
      return true;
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

    fetchMachinePlans: async ({ dispatch }, { planid, machinename, status }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=machinename=="${machinename}"%26%26status=="${status}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const otherPlans = records.findIndex((r) => r.planid !== planid);
        if (otherPlans > -1) {
          return true;
        }
      }
      return true;
    },

    fetchMachineDowntime: async ({ dispatch, state }, { machinename }) => {
      const { duration } = state;
      const durationInMs = duration * 60000;
      const starttime = new Date().getTime() - durationInMs;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'downtime',
          query: `?query=machinename=="${machinename}"%26%26downtimestart<=${starttime}%26%26reasonname=="Unassigned"&pagenumber=1&pagesize=1&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },

    fetchParameters: async ({ dispatch }, pid) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'pidparameters',
          query: `?query=partnumber=="${pid}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },

    fetchDowntimeReasons: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'downtimereasons',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },

    updateReason: async ({ dispatch }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'downtime',
          id,
          payload,
        },
        { root: true },
      );
      return updated;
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
