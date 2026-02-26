import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    time: 0,
    machine: '',
    inflationLoading: false,
    deflationLoading: false,
    pendingLoading: false,
    inflationError: false,
    deflationError: false,
    pendingError: false,
    shifts: [],
    machines: [],
    inflationQueue: [],
    deflationQueue: [],
    pendingQueue: [],
    selectedPlan: null,
    lastRefreshedAt: null,
  },
  mutations: {
    setLoading: set('loading'),
    setMachine: set('machine'),
    setTime: set('time'),
    setInflationLoading: set('inflationLoading'),
    setDeflationLoading: set('deflationLoading'),
    setPendingLoading: set('pendingLoading'),
    setInflationError: set('inflationError'),
    setDeflationError: set('deflationError'),
    setPendingError: set('pendingError'),
    setShifts: set('shifts'),
    setMachines: set('machines'),
    setInflationQueue: set('inflationQueue'),
    setDeflationQueue: set('deflationQueue'),
    setPendingQueue: set('pendingQueue'),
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

    fetchMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?query=assetid==7',
        },
        { root: true },
      );
      if (records && records.length) {
        const machines = sortArray(records, 'machinename')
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

    fetchQueueData: async ({
      commit, dispatch, getters, rootState, state,
    }) => {
      commit('setLoading', true);
      const { machine } = state;
      const { calendar: { businessTime: { date } } } = rootState;
      const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
      const [min, max] = getters.getDateRange([today, today]);
      await Promise.all([
        dispatch('fetchInflationQueue', { machine, min, max }),
        dispatch('fetchDeflationQueue', { machine, min, max }),
        dispatch('fetchPendingQueue', { machine, min, max }),
      ]);
      commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
      commit('setLoading', false);
    },

    fetchInflationQueue: async ({ commit, dispatch }, {
      machine, min, max,
    }) => {
      commit('setInflationLoading', true);
      commit('setInflationError', false);
      // TODO: Auto populate asset id
      const assetid = 7;
      // const { time } = state;
      let partMaster;
      const deletedPlans = [];

      const part = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'part',
          query: '?query=assetid==8%26%26gtinventory>0',
        },
        { root: true },
      );
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'planning',
          query: `?query=scheduledstart>=${min}%26%26treadmachine=="${machine}"%26%26assetid==${assetid}%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (part && part.results) {
        partMaster = part.results;
      }
      if (data && data.results) {
        let plans = data.results
          .sort((a, b) => a.scheduledstart - b.scheduledstart);
        const tempPlan = [];
        plans = plans.map(async (p) => {
          const result = await dispatch(
            'element/getRecords',
            {
              elementName: 'planning',
              query: `?query=planid=="${p.curingplan}"`,
            },
            { root: true },
          );
          let cp = {};
          let remainingtime;
          const currentTime = new Date().getTime();
          if (result && result.length) {
            [cp] = result;
            delete cp.planid;
            if (result[0].lastmetalstrip || result[0].requestedtime) {
              remainingtime = cp.lastcyclestart
                ? Math.ceil(((cp.lastcyclestart - currentTime) / 60000) + cp.curingtime)
                : Math.ceil((cp.scheduledstart - currentTime) / 60000);
            }
          }
          if (p.requestedtime) {
            remainingtime = Math.ceil((p.scheduledstart - currentTime) / 60000);
          }

          if (cp.status === 'inProgress' || cp.status === 'notStarted') {
            tempPlan.push({
              ...p,
              ...cp,
              remainingtime,
              remainingquantity: cp.plannedquantity - (cp.actualquantity || 0),
            });
          }
          return {
            ...p,
            ...cp,
            remainingtime,
            remainingquantity: cp.plannedquantity - (cp.actualquantity || 0),
          };
        });
        plans = await Promise.all(plans);
        plans = tempPlan.filter((p) => (
          p.remainingquantity !== 0
          && p.plannedquantity >= p.remainingquantity && (p.status === 'inProgress'
          || p.status === 'notStarted')));
        plans = plans.sort((a, b) => a.remainingtime - b.remainingtime);

        for (let i = 0; i < plans.length; i += 1) {
          for (let j = 0; j < partMaster.length; j += 1) {
            if (plans[i].partnumber === partMaster[j].partnumber && partMaster[j].gtinventory > 0) {
              partMaster[j].gtinventory -= 1;
              // delete plans
              deletedPlans.push(i);
              break;
            }
          }
        }
        for (let i = deletedPlans.length - 1; i >= 0; i -= 1) {
          plans.splice(deletedPlans[i], 1);
        }

        const cycleData = await dispatch(
          'element/getRecordsWithCount',
          {
            elementName: 'cycletime',
            query: `?query=scheduledstart<${max}%26%26scheduledstart>=${min}%26%26treadmachine=="${machine}"%26%26assetid==${assetid}%26%26cyclestatus=="inProgress"`,
          },
          { root: true },
        );
        if (cycleData && cycleData.results) {
          const cycles = cycleData.results;
          plans = plans.filter((i) => !cycles.filter((y) => y.planid === i.planid).length);
        }
        commit('setInflationQueue', plans);
        commit('setInflationError', false);
      } else {
        commit('setInflationQueue', []);
        commit('setInflationError', true);
      }
      commit('setInflationLoading', false);
    },

    fetchDeflationQueue: async ({ commit, dispatch }, {
      machine,
      min,
      max,
    }) => {
      commit('setDeflationLoading', true);
      commit('setDeflationError', false);
      // TODO: Auto populate asset id
      const assetid = 7;
      // const { time } = state;
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'cycletime',
          query: `?query=scheduledstart<${max}%26%26scheduledstart>=${min}%26%26treadmachine=="${machine}"%26%26assetid==${assetid}%26%26cyclestatus=="inProgress"`,
        },
        { root: true },
      );
      if (data && data.results) {
        const plans = data.results
          .sort((a, b) => a.scheduledstart - b.scheduledstart)
          .map((p) => {
            let remainingtime = p.lastcyclestart
              ? Math.ceil(((p.lastcyclestart - new Date().getTime()) / 60000) + p.curingtime)
              : Math.ceil((p.scheduledstart - new Date().getTime()) / 60000);
            if (p.requestedtime) {
              remainingtime = Math.ceil((p.treadscheduledstart - new Date().getTime()) / 60000);
            }
            return {
              ...p,
              remainingtime,
              cycletime: parseFloat(p.curingtime, 10) + parseFloat(p.handlingtime, 10),
              remainingquantity: p.plannedquantity - p.actualquantity,
            };
          });
          // .filter((p) => p.remainingtime <= time);
        commit('setDeflationQueue', plans);
        commit('setDeflationError', false);
      } else {
        commit('setDeflationQueue', []);
        commit('setDeflationError', true);
      }
      commit('setDeflationLoading', false);
    },

    fetchPendingQueue: async ({ commit, dispatch }, {
      machine,
      min,
      max,
    }) => {
      commit('setPendingLoading', true);
      commit('setPendingError', false);
      // TODO: Auto populate asset id
      const assetid = 8;
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'planning',
          query: `?query=scheduledstart<${max}%26%26scheduledstart>=${min}%26%26treadmachine=="${machine}"%26%26assetid==${assetid}%26%26status=="notStarted"`,
        },
        { root: true },
      );
      if (data && data.results) {
        let inflationResults = data.results.map(async (d) => {
          const plans = await dispatch(
            'element/getRecords',
            {
              elementName: 'planning',
              query: `?query=assetid==7%26%26curingplan=="${d.planid}"`,
            },
            { root: true },
          );
          return {
            ...d,
            hidden: plans && plans.length > 0,
          };
        });
        inflationResults = await Promise.all(inflationResults);
        commit('setPendingQueue', inflationResults.filter((p) => !p.hidden).sort((a, b) => a.sortindex - b.sortindex));
        commit('setPendingError', false);
      } else {
        commit('setPendingQueue', []);
        commit('setPendingError', true);
      }
      commit('setPendingLoading', false);
    },

    fetchPlan: async ({ commit, dispatch }, planId) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=curingplan=="${planId}"%26%26assetid==7`,
        },
        { root: true },
      );
      if (records && records.length) {
        // records[0].stdcycletime = records[0].curingtime + records[0].handlingtime;
        commit('setSelectedPlan', records[0]);
        return true;
      }
      commit('setSelectedPlan', null);
      return false;
    },

    fetchLastCycle: async ({ dispatch }, planid) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=curingplan=="${planid}"%26%26cyclestatus=="complete"&pagenumber=1&pagesize=1&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return null;
    },

    fetchCuringPlan: async ({ commit, dispatch }, planId) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=="${planId}"%26%26assetid==8`,
        },
        { root: true },
      );
      if (records && records.length) {
        records[0].status = 'inProgress';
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
    createPlan: async ({ dispatch }, { query, payload }) => {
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
          'element/getRecordById',
          {
            elementName: 'planning',
            id: created.id,
          },
          { root: true },
        );
        return plan;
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

    updatePart: async ({ dispatch }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'part',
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
