import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    selectedTheme: null,
    selectedScreen: null,
    loading: false,
    currentTime: null,
    shifts: [],
    reportdata: null,
  },
  mutations: {
    setLoading: set('loading'),
    setShifts: set('shifts'),
    setCurrentTime: set('currentTime'),
    setSelectedTheme: set('selectedTheme'),
    setSelectedScreen: set('selectedScreen'),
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
    getBatches: async ({ getters, dispatch }) => {
      const { shiftStartTime } = getters;
      console.log('shiftstrt', shiftStartTime);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=status=="complete"%26%26actualend>=${shiftStartTime}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return false;
    },
    getSubstations: async ({ dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'substation' },
        { root: true },
      );
      if (records) {
        const machines = sortArray(records, 'name');
        return machines;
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
  },
  getters: {
    getRandomNumber: () => ({ min, max }) => Math
      .floor(Math.random() * (max * 100 - min * 100) + min * 100) / (min * 100),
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
          console.log('currentShift', currentShift);
          return currentShift;
        }
        return currentShift;
      });
      console.log('shift', shiftTime);
      const findShiftTime = shiftTime.findIndex((obj) => obj > 0);
      return shiftTime[findShiftTime];
    },
  },
});
