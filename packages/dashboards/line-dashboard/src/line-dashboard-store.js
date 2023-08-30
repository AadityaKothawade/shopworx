import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
// import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    selectedTheme: null,
    loading: false,
    currentTime: null,
    shifts: [],
    machines: [],
    reportdata: null,
    selectedLine: [],
    selectedMachine: [],
    selectedShift: [],
  },
  mutations: {
    setLoading: set('loading'),
    setShifts: set('shifts'),
    setMachines: set('machines'),
    setCurrentTime: set('currentTime'),
    setSelectedTheme: set('selectedTheme'),
    setSelectedLine: set('selectedLine'),
    setSelectedMachine: set('selectedMachine'),
    setSelectedShift: set('selectedShift'),
  },
  actions: {
    setLoading: ({ commit }, value) => commit('setLoading', value),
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
        return true;
      }
      return false;
    },
    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?sortquery=name==1',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachines', records);
        return true;
      }
      return false;
    },
    getPlans: async ({ dispatch }, query) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getReport: async ({ dispatch }, { payload, reportName }) => {
      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName,
          payload,
        },
        { root: true },
      );
      return JSON.parse(reportData);
    },
    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },
  },
  getters: {
    lineList: ({ machines }) => {
      const machinelist = machines.sort((a, b) => a.linecode - b.linecode);
      const lines = machinelist.map((m) => m.linename);
      return [...new Set(lines)];
    },
    shiftList: ({ shifts }) => {
      const sortedshift = shifts.sort((a, b) => a.sortindex - b.sortindex);
      const shiftlist = sortedshift.map((shift) => shift.name);
      return [...new Set(shiftlist)];
    },
    machinesByLine: ({ machines, selectedLine }) => {
      const machineList = machines.filter((m) => selectedLine.includes(m.linename));
      return machineList.map((m) => m.machinename);
    },
    firstshift: ({ shifts }) => {
      const sorted = shifts.sort((a, b) => a.sortindex - b.sortindex);
      return sorted[0];
    },
    lastshift: ({ shifts }) => {
      const sorted = shifts.sort((a, b) => a.sortindex - b.sortindex).reverse();
      return sorted[0];
    },
    shiftStartTime: ({ shifts }) => {
      const shiftTime = shifts.map((ele) => {
        let currentShift = 0;
        if (ele.type === 'shift') {
          const [starthr, startmin] = ele.starttime.split(':');
          const [endhr, endmin] = ele.endtime.split(':');
          const date = (new Date().toISOString().split('T')[0]).replaceAll('-', '');
          const currentDate = new Date();
          const year = date.substring(0, 4);
          const month = date.substring(6, 4);
          const hour = currentDate.getHours();
          const min = currentDate.getMinutes();
          const currentTimeInMillis = new Date(year, month - 1, 1, parseInt(hour, 10),
            parseInt(min, 10), 0).getTime();
          const currentShiftStartTime = new Date(year, month - 1, 1, parseInt(starthr, 10),
            parseInt(startmin, 10), 0).getTime();
          const currentShiftEndTime = new Date(year, month - 1, 1, parseInt(endhr, 10),
            parseInt(endmin, 10), 0).getTime();
          currentShift = currentTimeInMillis >= currentShiftStartTime
            && currentTimeInMillis <= currentShiftEndTime ? currentShiftStartTime : 0;
          return currentShift;
        }
        return currentShift;
      });
      return shiftTime;
    },
  },
});
