import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
// import ReportData from './dummy-data/dummydata.json';

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    currentShift: null,
    currentDate: null,
    shifts: [],
    selectedTheme: null,
    shiftData: [],
    customerData: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setSelectedTheme: set('selectedTheme'),
    setShiftData: set('shiftData'),
    setCustomerData: set('customerData'),
  },
  actions: {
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
    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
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
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },

    getReportData: async ({
      state,
      commit,
      dispatch,
      rootState,
    }) => {
      const {
        currentDate,
        currentShift,
      } = state;
      const { activeSite } = rootState.user;
      const payload = {
        siteid: activeSite,
        start: currentDate, // 20221110 ,
        end: currentDate,
        shiftVal: currentShift,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'tacoofficetvdashboard',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        commit('setShiftData', data.shiftData);
        commit('setCustomerData', data.customerData);
      }
    },
  },
});
