/* eslint-disable no-param-reassign */
import { set, toggle } from '@shopworx/services/util/store.helper';

export default ({
  namespaced: true,
  state: {
    loading: false,
    checklists: {},
    selectedChecklist: [],
    lastRefreshedAt: null,
    allChecklist: [],
    savedChecklist: [],
    drawer: false,
    machines: [],
    shifts: [],
  },
  mutations: {
    setLoading: set('loading'),
    setChecklistType: set('checklistType'),
    setSelectedChecklist: set('selectedChecklist'),
    setProductDetails: set('productDetails'),
    setAllChecklist: set('allChecklist'),
    setSavedChecklist: set('savedChecklist'),
    toggleDrawer: toggle('drawer'),
    setDrawer: set('drawer'),
    setMachines: set('machines'),
    setShifts: set('shifts'),
  },
  actions: {
    fetchMachines: async ({ commit, rootState, dispatch }) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=${assetKey}=="${selectedAsset}"&sortquery=sequence==1`,
        },
        { root: true },
      );
      if (records && records.length) {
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
        commit('setShifts', records);
        return true;
      }
      return false;
    },
    fetchChecklist: async ({ dispatch, commit, rootGetters }) => {
      commit('setLoading', true);
      const filters = rootGetters['webApp/filters'];
      const machinename = filters.machinename.value;
      commit('setAllChecklist', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${machinename}"%26%26(checklisttype!='production'%26%26checklisttype!='Production'%26%26checklisttype!='PRODUCTION')&sortquery=sequence==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        const allChecklist = records;
        commit('setAllChecklist', allChecklist);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchSavedChecklist: async ({
      dispatch,
      commit,
      rootGetters,
    }) => {
      const filters = rootGetters['webApp/filters'];
      const date = parseInt(filters.date.value.replace(/-/g, ''), 10);
      const machinename = filters.machinename.value;
      const shift = filters.shiftName.value;
      const type = filters.checklistType.value;
      commit('setSavedChecklist', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistdata',
          query: `?query=machinename=="${machinename}"%26%26date==${date}%26%26checklisttype=="${type}"%26%26shiftName=="${shift}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const savedChecklist = records;
        commit('setSavedChecklist', savedChecklist);
      } else {
        dispatch('fetchChecklist');
      }
    },
    saveData: async ({
      dispatch,
      commit,
      getters,
      state,
      rootState,
      rootGetters,
    }) => {
      commit('setLoading', true);
      await dispatch('helper/getServerTime', null, { root: true });
      const { shiftName, date } = rootGetters['webApp/filters'];
      const { selectedOperator } = rootState.helper;
      let { checklistToFill } = getters;
      const { savedChecklist, shifts } = state;
      const dateVal = date?.value;
      const [year, month, day] = dateVal.split('-');
      const shiftVal = shiftName?.value;
      const selectedShift = shifts.filter((s) => s.name === shiftVal);
      const { starttime } = selectedShift[0];
      const startHour = parseInt(starttime.split(':')[0], 10);
      const st = `0${startHour}`.slice(-2);
      const startMins = starttime.split(':')[1];
      const timestamp = new Date(
        year,
        month - 1,
        day,
        parseInt(st, 10),
        parseInt(startMins, 10),
        0,
      ).getTime();
      checklistToFill = Object.values(checklistToFill);
      const tempChecklistData = [];
      const checklistData = [];
      checklistToFill.forEach((cl) => {
        tempChecklistData.push(...cl);
      });
      if (savedChecklist.length) {
        await dispatch('delete', tempChecklistData);
      }
      tempChecklistData.forEach((cl) => {
        delete cl.createdTimestamp;
        delete cl.elementName;
        delete cl.elementId;
        delete cl.questions;
        // eslint-disable-next-line no-underscore-dangle
        delete cl._id;
        delete cl.modifiedtimestamp;
        cl.timestamp = timestamp;
        cl.operatorname = selectedOperator.operatorname;
        cl.operatorcode = selectedOperator.operatorcode;
        checklistData.push(cl);
      });
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName: 'checklistdata',
          payload: checklistData,
        },
        { root: true },
      );
      if (created) {
        // commit('setSavedChecklist', []);
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordCreated',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'recordNotCreated',
        }, {
          root: true,
        });
      }
      commit('setLoading', false);
    },
    deleteChecklistById: async ({ dispatch }, id) => {
      const deleted = await dispatch(
        'element/deleteRecordById',
        {
          elementName: 'checklistdata',
          id,
        },
        { root: true },
      );
      return deleted;
    },
    delete: async ({ dispatch }, checklist) => {
      const ids = [
        // eslint-disable-next-line no-underscore-dangle
        ...checklist.map((p) => p._id),
      ];
      const deleted = await Promise.all(ids.map((id) => dispatch('deleteChecklistById', id)));
      if (deleted.every((d) => d)) {
        return true;
      }
      return false;
    },
  },
  getters: {
    machineList: ({ machines }) => {
      let machineList = [];
      if (machines && machines.length) {
        machineList = machines.map(({ machinename }) => ({
          text: machinename,
          value: machinename,
        }));
      }
      return machineList;
    },
    checklistType: ({ allChecklist }) => {
      let checklistType = [];
      if (allChecklist && allChecklist.length) {
        checklistType = [...new Set(allChecklist.map((item) => ({
          text: item.checklisttype,
          value: item.checklisttype,
        })))];
      }
      return checklistType;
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
    checklistToFill: ({ allChecklist, savedChecklist }, _, __, rootGetters) => {
      let checklist = null;
      const { checklistType } = rootGetters['webApp/filters'];
      const type = checklistType?.value;
      if (type && savedChecklist && allChecklist.length) {
        if (savedChecklist.length) {
          checklist = savedChecklist;
        } else if (!savedChecklist.length) {
          checklist = allChecklist.filter((cl) => cl.checklisttype === type);
        }
        if (checklist && checklist.length) {
          checklist = checklist.reduce((acc, curr) => {
            let { group } = curr;
            if (!group) {
              group = 'GENERAL';
            }
            acc[group] = acc[group] || [];
            if (curr.value === undefined) {
              if (curr.inputtype.toLowerCase() === 'radio') {
                curr.value = true;
              } else {
                curr.value = '';
              }
            } else {
              if (curr.value === 'false') {
                curr.value = false;
              }
              if (curr.value === 'true') {
                curr.value = true;
              }
            }
            acc[group].push(curr);
            return acc;
          }, {});
        }
      }
      return checklist;
    },
  },
});
