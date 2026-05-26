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
    yestedayworstpart: [],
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
    planParts: [],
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
    setMachine: reactiveSetArray('machines'),
    setCells: set('cells'),
    setShifts: set('shifts'),
    setMachineStatus: set('machineStatus'),
    setWorstPart: set('yestedayworstpart'),
    setPlanParts: set('planParts'),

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
        console.error('[Store] Error fetching server time:', e);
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
          commit('setCurrentDate', +data.date);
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
      console.log('[Store] Fetching records for element: businesshours (getShifts)');
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'businesshours',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log('[Store] Success fetching businesshours:', records);
        commit('setShifts', records);
        return records;
      }
      console.warn('[Store] No records found for businesshours');
      return [];
    },

    allShifts: async ({ dispatch, commit }) => {
      try {
        console.log('[Store] Fetching records for element: businesshours (allShifts)');
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'businesshours', query: '?sortquery=sortindex==1' },
          { root: true },
        );
        if (records && records.length) {
          console.log('[Store] Success fetching allShifts:', records);
          commit('setShifts', records);
          return records;
        }
        return false;
      } catch (e) {
        console.error('[Store] Error fetching allShifts:', e);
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
        console.log(`[Store] Fetching records for element: machine with query: ${query}`);
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'machine', query },
          { root: true },
        );
        if (records && records.length) {
          console.log('[Store] Success fetching machines:', records);
          commit('setMachines', records);
          const extractedCells = [...new Set(records.map((m) => m.machinecell).filter(Boolean))];
          commit('setCells', extractedCells);
          return records;
        }
        console.warn(`[Store] No machines found for query: ${query}`);
        return false;
      } catch (e) {
        console.error('[Store] Error fetching machines:', e);
        return false;
      }
    },

    getReports: async ({ dispatch }, { reportName, payload }) => {
      try {
        console.log(`[Store] Executing report: ${reportName} with payload:`, payload);
        const data = await dispatch(
          'report/executeReport',
          { reportName, payload },
          { root: true },
        );
        if (data && data.reportData) {
          console.log(`[Store] Success executing report ${reportName}:`, data.reportData);
          return data.reportData;
        }
        return data || false;
      } catch (e) {
        console.error(`[Store] Error executing report ${reportName}:`, e);
        return false;
      }
    },

    getDashboardReport: async ({ dispatch, commit }, query) => {
      try {
        console.log(`[Store] Fetching records for element: machinestatus with query: ${query}`);
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'machine', query },
          { root: true },
        );
        if (records && records.length) {
          console.log('[Store] Success fetching machinestatus (DashboardReport):', records);
          commit('setDashboardReport', records);
          return records;
        }
        console.warn(`[Store] No machinestatus records found for query: ${query}`);
        return false;
      } catch (e) {
        console.error('[Store] Error fetching machinestatus (DashboardReport):', e);
        return false;
      }
    },

    getFeedbackImg: async ({ dispatch }, query) => {
      try {
        console.log(`[Store] Fetching records for element:   with query: ${query}`);
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'sopfiles', query },
          { root: true },
        );
        console.log('[Store] Success fetching sopfiles:', records);
        return records;
      } catch (e) {
        console.error('[Store] Error fetching sopfiles:', e);
        return false;
      }
    },

    getCriticalPart: async ({ dispatch }, query) => {
      try {
        console.log(`[Store] Fetching records for element: criticalpart with query: ${query}`);
        const records = await dispatch(
          'element/getRecords',
          { elementName: 'criticalpart', query },
          { root: true },
        );
        console.log('[Store] Success fetching criticalpart:', records);
        return records;
      } catch (e) {
        console.error('[Store] Error fetching criticalpart:', e);
        return false;
      }
    },

    getRecords: async ({ dispatch }, { elementName, query }) => {
      try {
        console.log(`[Store] Generic getRecords for element: ${elementName} | Query: ${query}`);
        const records = await dispatch(
          'element/getRecords',
          { elementName, query },
          { root: true },
        );
        console.log(`[Store] Success generic getRecords for ${elementName}:`, records);
        return records;
      } catch (e) {
        console.error(`[Store] Error generic getRecords for ${elementName}:`, e);
        return false;
      }
    },

    createRecord: async ({ dispatch }, payload) => {
      try {
        console.log('[Store] Creating record for element: criticalpart', payload);
        const record = await dispatch(
          'element/createRecord',
          { elementName: 'criticalpart', payload },
          { root: true },
        );
        return record;
      } catch (e) { return false; }
    },

    updateRecord: async ({ dispatch }, payload) => {
      try {
        console.log('[Store] Updating record for element: criticalpart', payload);
        const record = await dispatch(
          'element/updateRecordById',
          { elementName: 'criticalpart', id: payload.id, payload: payload.elementData },
          { root: true },
        );
        return record;
      } catch (e) { return false; }
    },
    getFile: async ({ dispatch }, downloadLink) => {
      const records = await dispatch(
        'file/downloadMedia',
        downloadLink,
        { root: true },
      );
      if (records) {
        return window.URL.createObjectURL(records);
      }
      return false;
    },
    postFileData: async ({ commit, dispatch }, { filePayload, elementData }) => {
      const records = await dispatch(
        'element/uploadFiles',
        {
          elementName: 'sopfiles',
          payload: filePayload,
        },
        { root: true },
      );
      if (records && records.id) {
        dispatch('updateData', { id: records.id, elementData });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'CELLWISE_UPLOAD_ERROR',
        }, {
          root: true,
        });
      }
    },
    updateData: async ({ commit, dispatch }, { id, elementData }) => {
      const { partname, cellName } = elementData;
      const payload = {
        partname,
        cellname: cellName,
        widget: 'Quality Feedback',
      };

      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'sopfiles',
          id,
          payload,
        },
        { root: true },
      );

      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'FILE_UPLOAD_SUCCESS',
        }, { root: true });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'CELLWISE_UPDATE_ERROR',
        }, { root: true });
      }
    },
    deleteFile: async ({ dispatch }, id) => {
      const deleteParameter = await dispatch(
        'element/deleteRecordById',
        {
          elementName: 'sopfiles',
          id,
        },
        { root: true },
      );
      return deleteParameter;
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
