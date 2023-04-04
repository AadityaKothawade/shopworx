import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import moment from 'moment';

export default ({
  namespaced: true,
  state: {
    loading: false,
    dispenserNumber: null,
    machineName: null,
  },
  mutations: {
    setLoading: set('loading'),
    setDispenserNumber: set('dispenserNumber'),
    setMachineName: set('machineName'),
  },
  actions: {
    fetchInitialMachine: async ({ dispatch, commit }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?query=sequence==1',
        },
        { root: true },
      );
      if (records && records.length) {
        const [machineDetails] = records;
        const { machinename } = machineDetails;
        commit('setMachineName', machinename);
      }
      return false;
    },
    fetchLastDispenserNumber: async ({ state, dispatch }) => {
      const { machineName } = state;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'dispensernumber',
          query: `?query=machinename=="${encodeURIComponent(machineName)}"&sortquery=createdTimestamp==-1&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const [dispenserDetails] = records;
        const { dispensernumber } = dispenserDetails;
        return dispensernumber;
      }
      return false;
    },
    generateCode: async ({ rootState, commit }, lastDispenserNumber) => {
      const { serverTime } = rootState.helper;
      const initials = 'M';
      const year = moment(serverTime).format('YY');
      let weekNumber = moment(serverTime).isoWeek();
      if (weekNumber < 10) {
        weekNumber = `0${weekNumber}`;
      }
      let dispensernumber = null;
      if (lastDispenserNumber === null) {
        dispensernumber = `${initials}${year}${weekNumber}001`;
      } else {
        const lastDispenserWeek = lastDispenserNumber.substring(3, 5);
        let counter = parseInt(lastDispenserNumber.substring(5, 8), 10);
        counter += 1;
        if (counter < 10) {
          counter = `00${counter}`;
        } else if (counter > 10 && counter < 100) {
          counter = `0${counter}`;
        }
        dispensernumber = `${initials}${year}${weekNumber}${counter}`;
        // Logic for Resetting number to 001 On every Monday 6 AM
        if (parseInt(weekNumber, 10) !== parseInt(lastDispenserWeek, 10)) {
          const resetTime = moment(serverTime).startOf('isoWeek').add(6, 'h').valueOf();
          if (resetTime < serverTime) {
            dispensernumber = `${initials}${year}${weekNumber}001`;
          }
        }
      }
      commit('setDispenserNumber', dispensernumber);
    },
    upsertDispenserNumber: async ({ state, rootState, dispatch }) => {
      const { dispenserNumber, machineName } = state;
      const { serverTime } = rootState.helper;
      const records = await dispatch(
        'element/upsertRecordByQuery',
        {
          elementName: 'dispensernumber',
          record: {
            machinename: machineName,
            date: parseInt(moment(serverTime).format('YYYYMMDD'), 10),
            dispensernumber: dispenserNumber,
          },
          query: `?query=dispensernumber=="${dispenserNumber}"`,
        },
        { root: true },
      );
      if (records && records.id) {
        return true;
      }
      return false;
    },
    generateDispenserNumber: async ({ state, dispatch, commit }) => {
      commit('setLoading', true);
      commit('setDispenserNumber', []);
      const { machineName } = state;
      if (machineName) {
        const lastDispenserNumber = await dispatch('fetchLastDispenserNumber', machineName);
        if (lastDispenserNumber) {
          await dispatch('generateCode', lastDispenserNumber);
        } else {
          await dispatch('generateCode', null);
        }
      }
    },
  },
  getters: {
  },
});
