import { set } from '@shopworx/services/util/store.helper';
import SiteService from '@shopworx/services/api/site.service';

export default ({
  namespaced: true,
  state: {
    dashboards: [],
    loading: false,
  },
  mutations: {
    setDashboards: set('dashboards'),
    setLoading: set('loading'),
  },
  actions: {
    getAllDashboards: async ({ commit, rootState }) => {
      try {
        commit('setLoading', true);
        const { activeSite } = rootState.user;
        const queryParam = activeSite ? `?siteId=${activeSite}` : '';
        const { data } = await SiteService.getWebApps(queryParam);
        if (data && data.results) {
          commit('setDashboards', data.results);
          return true;
        }
        if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return false;
        }
      } catch (e) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'FETCH_DASHBOARDS_ERROR',
        }, {
          root: true,
        });
        return false;
      } finally {
        commit('setLoading', false);
      }
      return false;
    },

    getDashboardById: async ({ commit }, dashboardId) => {
      try {
        const { data } = await SiteService.getWebAppById(dashboardId);
        if (data && data.results) {
          return data.results;
        }
        if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return null;
        }
      } catch (e) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'FETCH_DASHBOARD_ERROR',
        }, {
          root: true,
        });
        return null;
      }
      return null;
    },

    createDashboard: async ({ dispatch, commit }, payload) => {
      try {
        const { data } = await SiteService.addWebapp(payload);
        if (data && data.created) {
          commit('helper/setAlert', {
            show: true,
            type: 'success',
            message: 'DASHBOARD_CREATED',
          }, {
            root: true,
          });
          await dispatch('getAllDashboards');
          return true;
        }
        if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return false;
        }
      } catch (e) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'CREATE_DASHBOARD_ERROR',
        }, {
          root: true,
        });
        return false;
      }
      return false;
    },

    updateDashboard: async ({ dispatch, commit }, { dashboardId, payload }) => {
      try {
        const { data } = await SiteService.updateWebapp(payload, dashboardId);
        if (data && data.updated) {
          commit('helper/setAlert', {
            show: true,
            type: 'success',
            message: 'DASHBOARD_UPDATED',
          }, {
            root: true,
          });
          await dispatch('getAllDashboards');
          return true;
        }
        if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return false;
        }
      } catch (e) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'UPDATE_DASHBOARD_ERROR',
        }, {
          root: true,
        });
        return false;
      }
      return false;
    },

    deleteDashboard: async ({ dispatch, commit }, dashboardId) => {
      try {
        const { data } = await SiteService.deleteWebApp(dashboardId);
        if (data && data.deleted) {
          commit('helper/setAlert', {
            show: true,
            type: 'success',
            message: 'DASHBOARD_DELETED',
          }, {
            root: true,
          });
          await dispatch('getAllDashboards');
          return true;
        }
        if (data && data.errors) {
          commit('helper/setAlert', {
            show: true,
            type: 'error',
            message: data.errors.errorCode,
          }, {
            root: true,
          });
          return false;
        }
      } catch (e) {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'DELETE_DASHBOARD_ERROR',
        }, {
          root: true,
        });
        return false;
      }
      return false;
    },
  },
});
