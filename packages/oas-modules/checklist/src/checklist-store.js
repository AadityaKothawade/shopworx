import { set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    checklistType: [],
    checklists: {},
    selectedChecklist: [],
    lastRefreshedAt: null,
    productDetails: null,
    allChecklist: null,
    savedChecklist: [],
  },
  mutations: {
    setLoading: set('loading'),
    setChecklistType: set('checklistType'),
    setChecklists: set('checklists'),
    setSelectedChecklist: set('selectedChecklist'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setProductDetails: set('productDetails'),
    setAllChecklist: set('allChecklist'),
    setSavedChecklist: set('savedChecklist'),
  },
  actions: {
    fetchChecklist: async ({ dispatch, commit, rootState }) => {
      commit('setLoading', true);
      commit('setChecklistType', []);
      const { selectedSubAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistmaster',
          query: `?query=machinename=="${selectedSubAsset}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const allChecklist = records;
        const checklistType = [...new Set(records.map((rec) => rec.checklisttype))];
        const [selectedChecklist] = checklistType;
        commit('setChecklistType', checklistType);
        commit('setSelectedChecklist', selectedChecklist);
        commit('setAllChecklist', allChecklist);
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    fetchProduct: async ({ dispatch, commit, rootState }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      commit('setLoading', true);
      commit('setProductDetails', null);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=machinename=="${selectedSubAsset}"%26%26productcode=="${productCode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        await dispatch('fetchSavedChecklist', productCode);
        const [productDetails] = records;
        commit('setProductDetails', productDetails);
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'productNotFound',
        }, {
          root: true,
        });
      }
      commit('setLoading', false);
    },
    fetchSavedChecklist: async ({
      dispatch,
      commit,
      rootState,
      state,
    }, productCode) => {
      const { selectedSubAsset } = rootState.helper;
      const { selectedChecklist } = state;
      commit('setSavedChecklist', []);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistdata',
          query: `?query=machinename=="${selectedSubAsset}"%26%26checklisttype=="${selectedChecklist}"%26%26productcode=="${productCode}"`,
        },
        { root: true },
      );
      if (records && records.length) {
        const savedChecklist = records;
        commit('setSavedChecklist', savedChecklist);
      }
    },
    saveData: async ({
      dispatch,
      commit,
      getters,
      state,
      rootState,
    }) => {
      commit('setLoading', true);
      await dispatch('helper/getServerTime', null, { root: true });
      const { serverTime, selectedOperator } = rootState.helper;
      let { checklistToFill } = getters;
      const { productDetails, savedChecklist } = state;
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
        delete cl._id;
        delete cl.modifiedtimestamp;
        cl.productcode = productDetails.productcode;
        cl.planid = productDetails.planid;
        cl.model = productDetails.model;
        cl.partname = productDetails.partname;
        cl.customer = productDetails.customer;
        cl.productcreatedat = productDetails.createdTimestamp;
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
        commit('setSavedChecklist', []);
        commit('setProductDetails', null);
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
    checklistToFill: ({
      productDetails,
      allChecklist,
      selectedChecklist,
      savedChecklist,
    }) => {
      let checklist = null;
      if (productDetails && savedChecklist.length) {
        checklist = savedChecklist;
      } else if (productDetails && !savedChecklist.length) {
        checklist = allChecklist.filter((cl) => cl.checklisttype === selectedChecklist);
      }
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
