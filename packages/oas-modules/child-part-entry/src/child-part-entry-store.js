import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
    machineDetails: null,
    holdReasons: [],
    onHoldData: [],
    productionChecklist: [],
    reworkReasons: [],
    qualityAndStoppage: [],
    downtimeReasons: [],
    // savedChecklist: [],
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setHoldReasons: set('holdReasons'),
    setOnHoldData: set('onHoldData'),
    setProductionChecklist: set('productionChecklist'),
    setReworkReasons: set('reworkReasons'),
    setQualityAndStoppage: set('qualityAndStoppage'),
    setDowntimeReasons: set('downtimeReasons'),
    // setSavedChecklist: set('savedChecklist'),
  },
  actions: {
    fetchMachine: async ({ dispatch, commit, rootState }) => {
      commit('setMachineDetails', null);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=machinename=="${selectedSubAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachineDetails', records[0]);
        return true;
      }
      return false;
    },
    fetchReworkReasons: async ({ dispatch, commit }) => {
      commit('setReworkReasons', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'reworkreasons',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setReworkReasons', records);
        return true;
      }
      return false;
    },
    fetchDowntimeReasons: async ({ dispatch, commit }) => {
      commit('setDowntimeReasons', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'downtimereasons',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDowntimeReasons', records);
        return true;
      }
      return false;
    },
    fetchPreviousMachine: async ({ dispatch }, sequence) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=sequence==${sequence}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchChecklist: async ({ dispatch }, { mac, code }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistdata',
          query: `?query=machinename=="${mac}"%26%26productcode=="${code}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return true;
      }
      return false;
    },
    fetchChecklistMaster: async ({ dispatch, commit, rootState }) => {
      commit('setLoading', true);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${selectedSubAsset}"%26%26checklisttype=="Production"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setProductionChecklist', records);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchHoldReasons: async ({ dispatch, commit }) => {
      commit('setHoldReasons', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'holdreasons',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setHoldReasons', records);
        return true;
      }
      return false;
    },
    fetchPlans: async ({ dispatch, commit }, payload) => {
      commit('setLoading', true);
      commit('setPlans', []);
      const { key, value } = payload;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=${key}=="${value}"%26%26(status=="notStarted"%7C%7Cstatus=="inProgress")`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setPlans', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    startPlan: async ({
      rootState,
      commit,
      dispatch,
    }, planId) => {
      // const { plans } = state;
      await dispatch('helper/getServerTime', null, { root: true });
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'planning',
          queryParam: `?query=planid=="${planId}"`,
          payload: {
            status: 'inProgress',
            actualstart: new Date(serverTime).getTime(),
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'PLAN_STARTED',
        }, {
          root: true,
        });
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'ERROR_PLAN_STARTED',
        }, {
          root: true,
        });
      }
    },
    completePlan: async ({ rootState, commit, dispatch }, planId) => {
      await dispatch('helper/getServerTime', null, { root: true });
      const { assetKey, selectedAsset, serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordByQuery',
        {
          elementName: 'planning',
          queryParam: `?query=planid=="${planId}"`,
          payload: {
            status: 'complete',
            actualend: new Date(serverTime).getTime(),
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'PLAN_COMPLETE',
        }, {
          root: true,
        });
        await dispatch('fetchPlans', { key: assetKey, value: selectedAsset });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'ERROR_PLAN_COMPLETE',
        }, {
          root: true,
        });
      }
    },
    fetchPlanById: async ({ dispatch, commit }, planId) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          query: `?query=planid=="${planId}"`,
        },
        { root: true },
      );
      commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchOnHoldData: async ({ dispatch, commit, rootState }, productCode) => {
      commit('setOnHoldData', []);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'onhold',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${productCode}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setOnHoldData', records);
        return true;
      }
      return false;
    },
    fetchBomList: async ({ dispatch, rootState }, plan) => {
      const { selectedSubAsset } = rootState.helper;
      const { partname } = plan;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'bom',
          query: `?query=machinename=="${selectedSubAsset}"%26%26partname=="${encodeURI(partname)}"&sortquery=sequence==1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchCycletimeEntry: async ({ dispatch, rootState }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${encodeURI(productCode)}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchChildPart: async ({ dispatch, rootState }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'childparts',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${encodeURI(productCode)}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchQualityAndStoppage: async ({ dispatch, commit, rootState }) => {
      commit('setQualityAndStoppage', []);
      const { selectedSubAsset, serverTime } = rootState.helper;
      let date = new Date(serverTime).toISOString().slice(0, 10);
      date = +date.split('-').join('');
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'qualityandstoppage',
          query: `?query=machinename=="${selectedSubAsset}"%26%26date==${date}`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setQualityAndStoppage', records);
        return true;
      }
      return false;
    },
    deleteRecordById: async ({ dispatch }, { id }) => {
      const deleted = await dispatch(
        'element/deleteRecordById',
        {
          elementName: 'qualityandstoppage',
          id,
        },
        { root: true },
      );
      return deleted;
    },
    createBulkRecords: async ({ dispatch }, { elementName, payload }) => {
      const created = await dispatch(
        'element/postBulkRecords',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      return created;
    },
    createRecord: async ({ dispatch }, { elementName, payload }) => {
      const created = await dispatch(
        'element/postRecord',
        {
          elementName,
          payload,
        },
        { root: true },
      );
      return created;
    },
    updateOnHoldRecordById: async ({ dispatch, commit, rootState }, { rec, ack }) => {
      await dispatch('helper/getServerTime', null, { root: true });
      const { serverTime } = rootState.helper;
      const records = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'onhold',
          id: rec._id,
          payload: {
            status: 'complete',
            endtime: new Date(serverTime).getTime(),
            duration: (new Date(serverTime).getTime() - rec.starttime),
            acknowledgement: ack,
          },
        },
        { root: true },
      );
      if (records) {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordUpdated',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordUpdationError',
        }, {
          root: true,
        });
      }
      return records;
    },
    saveData: async ({
      dispatch,
      commit,
      getters,
      rootState,
    }, { plan, code }) => {
      commit('setLoading', true);
      await dispatch('helper/getServerTime', null, { root: true });
      const { serverTime, selectedOperator } = rootState.helper;
      let { checklistToFill } = getters;
      checklistToFill = Object.values(checklistToFill);
      const tempChecklistData = [];
      const checklistData = [];
      checklistToFill.forEach((cl) => {
        tempChecklistData.push(...cl);
      });
      tempChecklistData.forEach((cl) => {
        delete cl.createdTimestamp;
        delete cl.elementName;
        delete cl.elementId;
        delete cl.questions;
        delete cl._id;
        delete cl.modifiedtimestamp;
        cl.productcode = code;
        cl.planid = plan.planid;
        cl.model = plan.model;
        cl.partname = plan.partname;
        cl.customer = plan.customer;
        cl.productcreatedat = plan.createdTimestamp;
        cl.timestamp = new Date(serverTime).getTime();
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
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'recordCreated',
        }, {
          root: true,
        });
        commit('setLoading', false);
        return true;
      }
      commit('helper/setAlert', {
        show: true,
        type: 'error',
        message: 'recordNotCreated',
      }, {
        root: true,
      });
      commit('setLoading', false);
      return false;
    },
  },
  getters: {
    checklistToFill: ({
      productionChecklist,
    }) => {
      let checklist = productionChecklist;
      if (checklist && checklist.length) {
        checklist = sortArray(checklist, 'parameter');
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
      return checklist;
    },
  },
});
