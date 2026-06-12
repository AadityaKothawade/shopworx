import { set } from '../../utils/helper';
import ServiceFactory from '../../service/ServiceFactory';

const ElementsService = ServiceFactory.get('elements');
const LINE_STATION_SUFFIX_REGEX = /-(in|mid|out|final)$/i;
const stripLineStationSuffix = (name) => (name || '').replace(LINE_STATION_SUFFIX_REGEX, '');
const DUMMY_MACHINE_DATA = [
  { machinename: 'IMH-01', linename: 'IMH-01' },
];

export default {
  namespaced: true,
  state: {
    machineData: null,
    machineName: null,
  },
  mutations: {
    SET_MACHINE_MASTER_DATA: set('machineData'),
    SET_SELECTED_MACHINE: set('machineName'),
  },
  actions: {
    async GET_MACHINE_MASTER_DATA({ commit, rootState }) {
      const { customerId } = rootState.indoramaMachineDashboard.auth;
      const { userId } = rootState.indoramaMachineDashboard.auth;
      try {
        const { data } = await ElementsService.getElement(
          'machine',
          customerId,
          userId,
          '&sortquery=shiftnumber==1',
        );
        if (data && data.results) {
          commit('SET_MACHINE_MASTER_DATA', data.results);
          return;
        }
      } catch (e) {
        // fall back below
      }
      commit('SET_MACHINE_MASTER_DATA', DUMMY_MACHINE_DATA);
    },
    SET_DEFAULT_SELECTION({ commit, rootState, state }, machine) {
      const { isLineDashboard } = rootState.indoramaMachineDashboard.dashboard;
      if (machine) {
        commit('SET_SELECTED_MACHINE', machine);
      } else if (state.machineData && state.machineData.length) {
        if (isLineDashboard) {
          const machinename = stripLineStationSuffix(state.machineData[0].machinename);
          commit('SET_SELECTED_MACHINE', machinename);
        } else {
          commit('SET_SELECTED_MACHINE', state.machineData[0].machinename);
        }
      }
    },
  },
};
