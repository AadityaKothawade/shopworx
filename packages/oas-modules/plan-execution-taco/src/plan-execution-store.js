import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    fetchPlans: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlans', []);
      const { key, value, linename } = payload;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=linename=="${linename}"%26%26${key}=="${value}"%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlans', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    startPlan: async ({
      state,
      rootState,
      commit,
      dispatch,
    }, { id, key, machinename }) => {
      const { plans } = state;
      const { serverTime } = rootState.helper;
      const { id } = payload;
      const inProgressPlans = plans.find((plan) => plan.status === 'inProgress');
      if (inProgressPlans) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'PLAN_ALREADY_RUNNING',
        }, {
          root: true,
        });
      } else {
        const records = await dispatch(
          'element/updateRecordById',
          {
            elementName: 'planning',
            id,
            payload: {
              status: 'inProgress',
              actualstart: new Date(serverTime).getTime(),
            },
          },
          { root: true },
        );
        if (records) {
          commit('helper/setAlert', {
            show: true,
            type: 'success',
            message: 'PLAN_STARTED',
          }, {
            root: true,
          });
          await dispatch('fetchPlans', { key, value: machinename });
        } else {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: 'ERROR_PLAN_STARTED',
          }, {
            root: true,
          });
        }
      }
    },
    completePlan: async ({ rootState, commit, dispatch }, payload) => {
      const { serverTime } = rootState.helper;
      const { id } = payload;
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'planning',
          id,
          payload: {
            status: 'complete',
            actualend: new Date(serverTime).getTime(),
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'PLAN_COMPLETE',
        }, {
          root: true,
        });
        await dispatch('fetchPlans', payload);
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'ERROR_PLAN_COMPLETE',
        }, {
          root: true,
        });
      }
    },
  },
  getters: {
  },
});
