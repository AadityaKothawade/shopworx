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
      const { key, value } = payload;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=${key}=="${value}"%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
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
    }, planId) => {
      const { plans } = state;
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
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
          'element/updateRecordByQuery',
          {
            elementName: 'planning',
            queryParam: `?query=planid=="${planId}"`,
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
          await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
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
    completePlan: async ({ rootState, commit, dispatch }, planId) => {
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'planning',
          queryParam: `?query=planid=="${planId}"`,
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
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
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
