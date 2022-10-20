import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    shifts: [],
    loading: false,
    reportdata: null,
    currentDate: null,
    selectedTheme: null,
    selectedStation: null,
    stations: [],
    intervalTime: 10,
  },
  mutations: {
    setShifts: set('shifts'),
    setLoading: set('loading'),
    setReportData: set('reportdata'),
    setSelectedTheme: set('selectedTheme'),
    setSelectedStation: set('selectedStation'),
    setInterval: set('intervalTime'),
    setStations: set('stations'),
  },
  actions: {
    setLoading: ({ commit }, value) => commit('setLoading', value),
    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records && records.length) {
        commit('setStations', records);
      }
      return false;
    },
    getPlan: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'planning', query: '?query=status=="inProgress"' },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getSOPs: async ({ dispatch }, query) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'filemaster', query },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getImage: async ({ dispatch }, downloadLink) => {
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
    // getBusinessTime: async ({ commit, dispatch }) => {
    //   const serverTime = await dispatch('getServerTime');
    //   if (serverTime) {
    //     const data = await dispatch(
    //       'calendar/getBusinessTime',
    //       serverTime,
    //       { root: true },
    //     );
    //     if (data) {
    //       commit('setCurrentShift', data.shiftName);
    //       commit('setCurrentHour', data.hour);
    //       commit('setDisplayHour', data.displayHour);
    //       commit('setCurrentDate', +data.date);
    //       return true;
    //     }
    //   }
    //   return false;
    // },
  },
});
