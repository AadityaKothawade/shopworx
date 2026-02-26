import { set } from '@shopworx/services/util/store.helper';
import SiteService from '@shopworx/services/api/site.service';
import UserService from '@shopworx/services/api/user.service';
import { sortArray } from '@shopworx/services/util/sort.service';

const ELEMENTS = {
  DEVICES: 'devices',
};

export default ({
  state: {
    deviceId: '',
    machines: [],
    elements: [],
    readyState: 0,
    parameters: [],
    substations: [],
    isDeviceElemAvailable: false,
  },
  mutations: {
    setDeviceId: set('deviceId'),
    setElements: set('elements'),
    setMachines: set('machines'),
    setParameter: set('parameters'),
    setSubstation: set('substations'),
    setReadyState: set('readyState'),
    setIsDeviceElemAvailable: set('isDeviceElemAvailable'),
  },
  actions: {
    getDeviceElement: async ({ commit, dispatch }) => {
      const element = await dispatch(
        'element/getElement',
        ELEMENTS.DEVICES,
        { root: true },
      );
      if (!element) {
        const deviceMaster = await dispatch('getDeviceMaster');
        if (deviceMaster) {
          const elementId = await dispatch('createDeviceElement', deviceMaster);
          if (elementId) {
            commit('setIsDeviceElemAvailable', true);
            return true;
          }
        }
        commit('setIsDeviceElemAvailable', false);
        return false;
      }
      commit('setIsDeviceElemAvailable', true);
      return true;
    },

    getDeviceMaster: async ({ dispatch }) => {
      const masterElements = await dispatch(
        'industry/getMasterElements',
        null,
        { root: true },
      );
      return masterElements
        .find((elem) => elem.masterElement.elementName === ELEMENTS.DEVICES);
    },

    createDeviceElement: async ({ dispatch }, deviceMaster) => {
      const element = deviceMaster.masterElement;
      const tags = deviceMaster.masterTags;
      const payload = {
        element,
        tags,
      };
      const elementId = await dispatch(
        'element/createElementAndTags',
        payload,
        { root: true },
      );
      return elementId;
    },

    getLastDashboardURL: async ({ dispatch, state }) => {
      const { deviceId } = state;
      const result = await dispatch(
        'element/getRecords',
        {
          elementName: 'devices',
          query: `?query=deviceid=="${deviceId}"%26%26status=="CAST"&sortquery=createdTimestamp==-1`,
        },
        { root: true },
      );
      if (result && result.length) {
        return result[0].dashboardurl;
      }
      return false;
    },

    createTV: async ({ dispatch }, payload) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName: 'devices',
          payload,
        },
        { root: true },
      );
      return created;
    },

    updateTV: async ({ dispatch }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'devices',
          id,
          payload,
        },
        { root: true },
      );
      return updated;
    },

    createNewDashboard: async ({ dispatch }, { dashboardPayload, roleIds }) => {
      try {
        const { data } = await SiteService.addWebapp(dashboardPayload);
        if (data && data.created) {
          return dispatch('createDashboardAccess', { dashboardId: data.webAppId, roleIds });
        }
      } catch (e) {
        return false;
      }
      return false;
    },

    createDashboardAccess: async (_, { dashboardId, roleIds }) => {
      const createAccess = roleIds.map(async (roleId) => {
        const { data } = await UserService.createWebAppAccess({
          roleId,
          webAppIds: [dashboardId],
        });
        if (data && data.created) {
          return true;
        }
        return false;
      });
      const results = await Promise.all(createAccess);
      return results.every((res) => res === true);
    },

    getDashboard: async (_, webAppId) => {
      try {
        const { data } = await SiteService.getWebAppById(webAppId);
        if (data && data.results) {
          return data.results;
        }
      } catch (e) {
        return false;
      }
      return false;
    },

    updateDashboard: async (_, { dashboardPayload, webAppId }) => {
      try {
        const { data } = await SiteService.updateWebapp(dashboardPayload, webAppId);
        if (data) {
          return data;
        }
      } catch (e) {
        return false;
      }
      return false;
    },

    deleteDashboard: async (_, webAppId) => {
      try {
        const { data } = await SiteService.deleteWebApp(webAppId);
        if (data && data.deleted) {
          return data.deleted; // remove this line after server fix.
          // TODO: delete webapp access requires server fix.
          // return dispatch('deleteWebAppAccess', webAppId);
        }
      } catch (e) {
        return false;
      }
      return false;
    },

    deleteWebAppAccess: async (_, webAppId) => {
      try {
        const { data } = await SiteService.deleteWebAppAccess(webAppId);
        if (data && data.deleted) {
          return data.deleted;
        }
      } catch (e) {
        return false;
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
        commit('setMachines', records);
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

    getSubstation: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'substation',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setSubstation', records);
        return true;
      }
      return false;
    },

    getParameter: async ({ commit, dispatch }, { query }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'parameters',
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setParameter', records);
        return true;
      }
      return false;
    },
  },
  getters: {
    machineList: ({ machines }) => {
      let machineList = [];
      if (machines && machines.length) {
        machineList = sortArray(machines, 'machinename').map(({ machinename }) => ({
          name: machinename,
        }));
      }
      return machineList;
    },
    substationList: ({ substations }) => {
      let substationList = [];
      if (substations && substations.length) {
        substationList = substations.map((e) => ({
          name: e.description ? e.description : e.id,
          id: e.id,
        })).sort();
      }
      return substationList;
    },
    parameterList: ({ parameters }) => {
      let parameterList = [];
      if (parameters && parameters.length) {
        parameterList = parameters.map((e) => ({
          name: e.name,
          description: e.description ? e.description : e.name,
          unit: e.unit,
        })).sort();
      }
      return parameterList;
    },
  },
});
