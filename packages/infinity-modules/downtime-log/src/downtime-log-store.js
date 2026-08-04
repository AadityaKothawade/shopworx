import { set, toggle } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

const getReasonIsPlanned = (reason) => {
  const plannedKey = Object.keys(reason || {}).find((key) => {
    const normalizedKey = key.replace(/[^a-z0-9]/gi, '').toLowerCase();
    return normalizedKey === 'isplanned' || normalizedKey === 'isplaned';
  });

  if (!plannedKey || reason[plannedKey] === undefined || reason[plannedKey] === null) {
    return null;
  }

  if (typeof reason[plannedKey] === 'boolean') {
    return reason[plannedKey];
  }

  return String(reason[plannedKey]).trim().toLowerCase() === 'true';
};

export default ({
  namespaced: true,
  state: {
    masterData: [],
    drawer: false,
    onboarded: true,
    machines: [],
    shifts: [],
    downtimeList: [],
    loading: false,
    error: false,
    downtimeReasons: [],
    downtimeCount: 0,
    filteredDowntimeCount: null,
    toggleSelection: false,
    selectedDowntimes: [],
    lastRefreshedAt: null,
  },
  mutations: {
    setMasterData: set('masterData'),
    setSelectedDowntimes: set('selectedDowntimes'),
    setToggleSelection: set('toggleSelection'),
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setOnboarded: set('onboarded'),
    setMachines: set('machines'),
    setShifts: set('shifts'),
    setLoading: set('loading'),
    setError: set('error'),
    setDowntimeReasons: set('downtimeReasons'),
    setDowntimeCount: set('downtimeCount'),
    setFilteredDowntimeCount: set('filteredDowntimeCount'),
    setDowntimeList: set('downtimeList'),
    setLastRefreshedAt: set('lastRefreshedAt'),
  },
  actions: {
    getOnboardingState: async ({ commit, dispatch }) => {
      const isDowntimeReasonElementAvailable = await dispatch('getDowntimeReasonsElement');
      if (isDowntimeReasonElementAvailable) {
        commit('setOnboarded', true);
      } else {
        commit('setOnboarded', false);
      }
    },

    getMasterData: async ({
      commit,
      dispatch,
      rootGetters,
    }) => {
      const licensedAssets = rootGetters['user/licensedAssets'];
      const masterElements = await dispatch(
        'industry/getMasterElements',
        null,
        { root: true },
      );
      const masterAssets = await dispatch(
        'industry/getAssets',
        null,
        { root: true },
      );
      if (masterElements && masterElements.length) {
        const filteredMasterElements = masterElements
          .filter((elem) => elem.masterElement.elementName === 'downtimereasons')
          .map((elem) => {
            if (elem.masterElement.assetBased) {
              if (masterAssets && masterAssets.length) {
                const availableAssets = elem.masterTags.map((tag) => tag.assetId);
                const provisionedAssets = [...new Set(availableAssets)];
                return provisionedAssets
                  .filter((asset) => licensedAssets.includes(asset))
                  .map((provisionedAsset) => {
                    const tags = elem.masterTags.filter((tag) => tag.assetId === provisionedAsset);
                    const { assetName, assetDescription } = masterAssets
                      .find((asset) => asset.id === provisionedAsset);
                    return {
                      tags: tags.filter((t) => !t.hide),
                      hiddenTags: tags.filter((t) => t.hide),
                      success: false,
                      loading: false,
                      assetId: provisionedAsset,
                      element: elem.masterElement,
                      title: `${elem.masterElement.elementDescription} - ${assetDescription}`,
                      expectedFileName: `${elem.masterElement.elementName}-${assetName}.csv`,
                    };
                  });
              }
            }
            return {
              assetId: 0,
              success: false,
              loading: false,
              hiddenTags: elem.masterTags.filter((t) => t.hide),
              tags: elem.masterTags.filter((t) => !t.hide),
              element: elem.masterElement,
              title: elem.masterElement.elementDescription,
              expectedFileName: `${elem.masterElement.elementName}.csv`,
            };
          });
        commit('setMasterData', filteredMasterElements.flat());
        return true;
      }
      return false;
    },

    getDowntimeReasonsElement: async ({ dispatch }) => {
      const downtimeReasonsElement = await dispatch(
        'element/getElement',
        'downtimereasons',
        { root: true },
      );
      return downtimeReasonsElement;
    },

    fetchMachines: async ({ commit, rootState, dispatch }) => {
      const { assetKey, selectedAsset } = rootState.helper;
      let records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
        },
        { root: true },
      );
      if (records && records.length) {
        if (assetKey && assetKey === 'linename') {
          records = records.filter((rec) => rec.linename === selectedAsset
          && rec.isdowntime === true);
        } else if (assetKey && assetKey === 'machinename') {
          records = records.filter((rec) => rec.machinename === selectedAsset);
        }
        commit('setMachines', records);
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
        const allShifts = records.filter((rec) => rec.type === 'shift');
        const shiftList = [...new Set(allShifts.map((item) => item.name))];
        commit('setShifts', shiftList);
        return true;
      }
      return false;
    },

    fetchDowntimeReasons: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'downtimereasons' },
        { root: true },
      );
      if (records) {
        const downtimeReasons = records.map((record) => {
          const isPlanned = getReasonIsPlanned(record);

          if (isPlanned === null) {
            return record;
          }

          return {
            ...record,
            isPlanned,
          };
        });

        commit('setDowntimeReasons', downtimeReasons);
        return true;
      }
      return false;
    },

    fetchDowntimeList: async ({
      commit,
      dispatch,
      state,
      rootState,
      rootGetters,
    }) => {
      const filters = rootGetters['webApp/filters'];
      const { assetKey } = rootState.helper;
      const date = parseInt(filters.date.value.replace(/-/g, ''), 10);
      commit('setLoading', true);
      commit('setDowntimeList', []);
      commit('setError', false);
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'downtime',
          query: `?query=date==${date}`,
        },
        { root: true },
      );
      if (data && data.results) {
        if (assetKey && (assetKey === 'linename' || assetKey === 'machinename')) {
          let { machines } = state;
          machines = machines.map((mac) => mac.machinename);
          data.results = data.results.filter((rec) => machines.includes(rec.machinename));
        }
        commit('setDowntimeList', data.results);
        commit('setDowntimeCount', data.results.length);
        commit('setError', false);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB'));
      } else {
        commit('setDowntimeList', []);
        commit('setDowntimeCount', 0);
        commit('setError', true);
      }
      commit('setLoading', false);
    },

    updateReason: async ({ dispatch, commit, state }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'downtime',
          id,
          payload,
        },
        { root: true },
      );
      if (updated) {
        let { downtimeList } = state;
        downtimeList = downtimeList.map((dt) => {
          // eslint-disable-next-line
          if (dt._id === id) {
            return {
              ...dt,
              ...payload,
            };
          }
          return dt;
        });
        commit('setDowntimeList', []);
        commit('setDowntimeList', downtimeList);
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
    machineList: ({ machines }) => {
      let machineList = [];
      if (machines && machines.length) {
        machineList = sortArray(machines, 'machinename').map(({ machinename }) => ({
          name: machinename,
          value: machinename,
        }));
      }
      return machineList;
    },

    shiftList: ({ shifts }) => {
      let shiftList = [];
      if (shifts && shifts.length) {
        shiftList = shifts.map((s) => ({
          name: s,
          value: s,
        }));
      }
      return shiftList;
    },

    downtime: ({ downtimeList }, getters, rootState, rootGetters) => {
      let downtime = null;
      if (downtimeList && downtimeList.length) {
        downtime = rootGetters['webApp/filteredRecords'](downtimeList);
        downtime = rootGetters['webApp/sortedRecords'](downtime);
        downtime = rootGetters['webApp/groupedRecords'](downtime);
      }
      if (!downtime || !Object.keys(downtime).length) {
        downtime = null;
      }
      return downtime;
    },
  },
});
