import { set } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    showSaveBtn: false,
    config: [],
    userId: '',
    username: '',
    customerId: '',
    shifts: [],
    // machines: [],
    // serverTime: 0.3,
    dataFromJSON: false,
    dashboardreport: '',
    robotData: [],
    robotStatus: [],
    slideInterval: 60,
    intervalfetch: 60,
  },
  mutations: {
    setLoading: set('loading'),
    setShowSaveBtn: set('showSaveBtn'),
    setConfig: set('config'),
    setUserId: set('userId'),
    setCustomerId: set('customerId'),
    setUsername: set('username'),
    setShifts: set('shifts'),
    // setMachines: set('machines'),
    // setServerTime: set('serverTime'),
    setDataFromJSON: set('dataFromJSON'),
    setDashboardReport: set('dashboardreport'),
    setRobotData: set('robotData'),
    setRobotStatus: set('robotStatus'),
    setSlideInterval: set('slideInterval'),
    setIntervalFetch: set('intervalfetch'),
  },
  actions: {
    fetchConfig: async ({ commit, dispatch }) => {
      commit('setConfig', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'dashboardconfig',
        },
        { root: true },
      );
      if (records && records.length) {
        const data = JSON.parse(records[0].config);
        commit('setConfig', data);
        commit('setSlideInterval', data.slideIntervalInSec);
        return data;
      }
      return false;
    },
    // fetchParameters
    fetchParameters: async ({ commit, dispatch }) => {
      commit('setConfig', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'parameters',
        },
        { root: true },
      );
      if (records && records.length) {
        console.log(records);
        const data = JSON.parse(records[0].config);
        return data;
      }
      return false;
    },
  },
});
