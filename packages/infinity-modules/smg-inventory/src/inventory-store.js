import {
  set, reactiveSetArray,
} from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    calendarRef: null,
    calendarFocus: '',
    today: new Date().toISOString().substr(0, 10),
    // drawer: true,
    view: 'default',
    assets: [],
    machines: [],
    solutions: [],
    taskList: [],
    loading: false,
    error: false,
    taskCount: 0,
    lastRefreshedAt: null,
    selectedSparepart: null,
  },
  mutations: {
    setCalendarRef: set('calendarRef'),
    setCalendarFocus: set('calendarFocus'),
    // setDrawer: set('drawer'),
    // toggleDrawer: toggle('drawer'),
    setView: set('view'),
    setAssets: set('assets'),
    setSparepart: set('selectedSparepart'),
    setMachines: set('machines'),
    setSolutions: set('solutions'),
    setLoading: set('loading'),
    setError: set('error'),
    setTaskCount: set('taskCount'),
    setTaskList: set('taskList'),
    setTask: reactiveSetArray('taskList'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setOperators: set('operators'),
  },
  actions: {
    fetchAssets: async ({ commit, dispatch }) => {
      const assets = await dispatch(
        'industry/getAssets',
        null,
        { root: true },
      );
      if (assets && assets.length) {
        commit('setAssets', assets);
        return true;
      }
      return false;
    },
  },
  getters: {
    isCalendarView: ({ view }) => view !== 'default',

    selectedAsset: ({ assets }) => (assetId) => {
      let asset = null;
      if (assets && assets.length && assetId) {
        asset = assets.find((a) => a.id === assetId);
        if (asset) {
          asset = asset.assetName;
        }
      }
      return asset;
    },

    getDateRange: () => ([start, end]) => {
      const [sYear, sMonth, sDay] = start.split('-');
      const [eYear, eMonth, eDay] = end.split('-');
      const startDate = new Date(
        sYear,
        parseInt(sMonth, 10) - 1,
        sDay,
      );
      const endDate = new Date(
        eYear,
        parseInt(eMonth, 10) - 1,
        parseInt(eDay, 10) + 1,
      );
      return [
        startDate.getTime(),
        endDate.getTime(),
      ];
    },
  },
});
