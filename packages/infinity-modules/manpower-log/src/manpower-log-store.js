import { set, toggle } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    drawer: true,
    cells: [],
    shifts: [],
    manpowerList: [],
    loading: false,
    error: false,
    manpowerCount: 0,
    lastRefreshedAt: null,
  },
  mutations: {
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setCells: set('cells'),
    setShifts: set('shifts'),
    setLoading: set('loading'),
    setError: set('error'),
    setManpowerCount: set('manpowerCount'),
    setManpowerList: set('manpowerList'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    fetchCells: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cell',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setCells', records);
        return true;
      }
      return false;
    },

    fetchShifts: async ({ commit, dispatch }) => {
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

    fetchManpowerList: async ({ commit, dispatch, rootGetters }) => {
      const filters = rootGetters['webApp/filters'];
      const date = parseInt(filters.date.value.replace(/-/g, ''), 10);
      commit('setLoading', true);
      commit('setManpowerList', []);
      commit('setError', false);
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'manpower',
          query: `?query=date==${date}`,
        },
        { root: true },
      );
      if (data && data.results) {
        commit('setManpowerList', data.results);
        commit('setManpowerCount', data.totalCount);
        commit('setError', false);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB'));
      } else {
        commit('setManpowerList', []);
        commit('setManpowerCount', 0);
        commit('setError', true);
      }
      commit('setLoading', false);
    },

    updateReason: async ({ dispatch, commit, state }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'manpower',
          id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        let { manpowerList } = state;
        manpowerList = manpowerList.map((dt) => {
          // eslint-disable-next-line
          if (dt._id === id) {
            return {
              ...dt,
              ...payload,
            };
          }
          return dt;
        });
        commit('setManpowerList', []);
        commit('setManpowerList', manpowerList);
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'DOWNTIME_UPDATE',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'DOWNTIME_UPDATE',
        }, {
          root: true,
        });
      }
    },
  },
  getters: {
    cellList: ({ cells }) => {
      let cellList = [];
      if (cells && cells.length) {
        cellList = sortArray(cells, 'cellname').map(({ cellname }) => ({
          text: cellname,
          value: cellname,
        }));
      }
      return cellList;
    },

    shiftList: ({ shifts }) => {
      let shiftList = [];
      if (shifts && shifts.length) {
        const allShifts = shifts.filter((rec) => rec.type === 'shift');
        shiftList = [...new Set(allShifts.map((item) => ({
          ...item,
          text: item.name,
          value: item.name,
        })))];
      }
      return shiftList;
    },
  },
});
