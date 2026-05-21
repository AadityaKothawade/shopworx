// import { reactiveSetArray, set } from '../../../services/util/store.helper';
// import HourService from '../../../services/api/hour.service';
// import ServiceFactory from './service/ServiceFactory';

// const ELEMENTS_SERVICE = ServiceFactory.get('elements');
// eslint-disable-next-line import/no-extraneous-dependencies
import axios from 'axios';
import { reactiveSetArray, set } from '../../../services/util/store.helper';
import HourService from '../../../services/api/hour.service';

export default {
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    serverTime: null,
    currentShift: null,
    selectedCell: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedView: 'shift',
    machines: [],
    cells: [],
    shifts: [],
    machineStatus: [],
    selectedTheme: null,
    userId: '',
    customerId: '',
    username: '',
    dashboardreport: '',
    downtimeResone: [],
    dataFromJSON: false,
    intervalfetch: 50,
    configDrawer: false,
    theme: {
      isDark: true,
      themes: {
        dark: {
          cardbg: '#15191E',
          subtitlecolor: '#A1A3A5',
          titlecolor: '#FFFFFF',
          error: '#ED5353',
          success: '#21C77C',
        },
        light: {
          cardbg: '#FFFFFF',
          subtitlecolor: '#333333',
          titlecolor: '#15191E',
          error: '#FF5252',
          success: '#21C77C',
        },
      },
    },
    config: {
      greaterthangreen: 80,
      lessthanred: 70,
      colors: {
        safe: '#21CE99',
        warning: '#FFDA6B',
        danger: '#ED5353',
      },
    },
  },

  mutations: {
    setLoading: set('loading'),
    setCurrentTime: set('currentTime'),
    setServerTime: set('serverTime'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setSelectedCell: set('selectedCell'),
    setSelectedView: set('selectedView'),
    setMachines: set('machines'),
    setDowntimeReasons: set('downtimeReasons'),
    setMachine: reactiveSetArray('machines'),
    setCells: set('cells'),
    setShifts: set('shifts'),
    setMachineStatus: set('machineStatus'),

    setTheme: set('theme'),
    setSelectedTheme: set('selectedTheme'),
    setUserId: set('userId'),
    setCustomerId: set('customerId'),
    setUsername: set('username'),
    setDashboardReport: set('dashboardreport'),
    setDataFromJSON: set('dataFromJSON'),
    setConfigJson: set('config'),
    setIntervalFetch: set('intervalfetch'),
    setConfigDrawer: set('configDrawer'),
  },

  actions: {
    getServerTime: async ({ commit }) => {
      try {
        const { data } = await HourService.getCurrentTime();
        if (data && data.results) {
          commit('setCurrentTime', data.results);
          commit('setServerTime', data.results);
          return data.results;
        }
        return false;
      } catch (e) {
        console.error('Error fetching server time:', e);
        return false;
      }
    },

    getBusinessTime: async ({ commit, dispatch }) => {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          commit('setCurrentDate', +data.date); // Preserves format like 20230224
          return true;
        }
      }
      return false;
    },

    getAvailableTime: async ({ state, getters }) => {
      const { selectedView, currentTime } = state;
      const now = currentTime;
      if (selectedView === 'shift') {
        const { shiftStartTime } = getters;
        if (!shiftStartTime) return 0;
        try {
          const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
          if (data) return now - shiftStartTime - data.results;
        } catch (e) { /* ignore */ }
        return now - shiftStartTime;
      }
      return 0;
    },

    getShifts: async ({ commit, dispatch }) => {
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
        return records;
      }
      return [];
    },

    allShifts: async ({ dispatch, commit }) => {
      try {
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'businesshours', query: '?sortquery=sortindex==1' },
          { root: true },
        );
        if (records && records.length) {
          commit('setShifts', records);
          return records;
        }
        return false;
      } catch (e) {
        return false;
      }
    },

    currentShift: async ({ state, dispatch }) => {
      if (!state.currentShift) {
        await dispatch('getBusinessTime');
      }
      return state.currentShift;
    },

    getMachines: async ({ dispatch, commit }, query) => {
      try {
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'machine', query },
          { root: true },
        );
        if (records && records.length) {
          commit('setMachines', records);
          const extractedCells = [...new Set(records.map((m) => m.machinecell).filter(Boolean))];
          commit('setCells', extractedCells);
          return records;
        }
        return false;
      } catch (e) {
        return false;
      }
    },
    fetchDowntimeReasons: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'downtimereasons' },
        { root: true },
      );
      if (records) {
        commit('setDowntimeReasons', records);
        return true;
      }
      return false;
    },

    getReports: async ({ dispatch }, { reportName, payload }) => {
      try {
        const data = await dispatch(
          'report/executeReport',
          { reportName, payload },
          { root: true },
        );
        if (data && data.reportData) return data.reportData;
        return data || false;
      } catch (e) {
        return false;
      }
    },

    getDashboardReport: async ({ dispatch, commit }, query) => {
      try {
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'machinestatus', query },
          { root: true },
        );
        if (records && records.length) {
          commit('setDashboardReport', records);
          return records;
        }
        return false;
      } catch (e) {
        return false;
      }
    },

    getFileData: async (context, filename) => {
      try {
        // Direct axios call replaces the need for the broken ServiceFactory
        const response = await axios.get(filename);
        if (response && response.data) return response.data;
        return false;
      } catch (e) {
        return false;
      }
    },
  },

  getters: {
    activeSite: (state, getters, rootState) => {
      let site = rootState.user?.activeSite || rootState.auth?.user?.site_id;

      if (!site) {
        try {
          const swxUser = JSON.parse(localStorage.getItem('user') || '{}');
          site = swxUser?.site_id
            || swxUser?.site?.id || swxUser?.customer?.site_id || swxUser?.activeSiteId;
        } catch (e) { /* ignore */ }
      }

      if (!site && state.machines && state.machines.length > 0) {
        site = state.machines[0].siteId || state.machines[0].siteid;
      }

      return site;
    },

    filteredMachines: ({ machines, selectedCell }) => {
      if (selectedCell) return machines.filter((m) => m.machinecell === selectedCell);
      return machines;
    },

    shiftStartTime: ({ shifts, currentShift, currentDate }) => {
      if (!shifts || !shifts.length || !currentShift || !currentDate) return null;
      const shift = shifts.find((s) => s.shift === currentShift || s.shiftname === currentShift);
      if (!shift || !shift.starttime) return null;

      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(4, 6);
      const day = date.substring(6, 8);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    hourStartTime: ({ displayHour, currentDate }) => {
      if (!displayHour || !currentDate) return null;
      const [start] = displayHour.split('-');
      const [hr, min] = start.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(4, 6);
      const day = date.substring(6, 8);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    machinenames: (state) => state.machines.map((m) => m.machinename),

    shiftdate: (state) => {
      if (!state.currentDate) return '';
      const dateStr = state.currentDate.toString();
      // Safely converts '20230224' into '2023-02-24' so the component's .split('-') works perfectly
      if (dateStr.length === 8) {
        return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
      }
      return dateStr;
    },

    firstShift(state) {
      if (state.shifts && state.shifts.length) {
        return state.shifts[0];
      }
      return null;
    },

    activeTheme(state) {
      return (state.theme && state.theme.isDark) ? 'dark' : 'light';
    },
  },
};
