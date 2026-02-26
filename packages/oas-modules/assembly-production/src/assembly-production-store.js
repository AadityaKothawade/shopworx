/* eslint-disable no-param-reassign */
import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    plans: [],
    lastRefreshedAt: null,
    machineDetails: null,
    productionChecklist: [],
    qualityAndStoppage: [],
    downtimeReasons: [],
  },
  mutations: {
    setLoading: set('loading'),
    setPlans: set('plans'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setMachineDetails: set('machineDetails'),
    setProductionChecklist: set('productionChecklist'),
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
    fetchPreviousMachine: async ({ rootState, dispatch }, sequence) => {
      const { assetKey, selectedAsset } = rootState.helper;
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: `?query=${assetKey}=="${selectedAsset}"%26%26sequence==${sequence}`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records[0];
      }
      return false;
    },
    fetchChecklist: async ({ dispatch }, { mac, code, planId }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'checklistdata',
          query: `?query=machinename=="${mac}"%26%26productcode=="${code}"%26%26planid=="${planId}"&pagesize=1&pagenumber=1`,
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
          query: `?query=machinename=="${selectedSubAsset}"%26%26(checklisttype=="PRODUCTION"%7C%7Cchecklisttype=="Production"%7C%7Cchecklisttype=="production")&sortquery=sequence==1`,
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
        let planArray = records.filter((plan) => plan.status === 'inProgress').map((plan) => plan.planid);
        if (planArray && planArray.length) {
          planArray = `{${planArray.toString()}}`;
          const productionData = await dispatch('getReportData', planArray);
          records.forEach((plan) => {
            plan.isComplete = false;
            productionData.forEach((prod) => {
              if (plan.planid === prod.planid) {
                plan.produced = prod.qty;
                if (plan.plannedquantity <= plan.produced) {
                  plan.isComplete = true;
                }
              }
            });
          });
        }
        commit('setPlans', records);
        commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB', { hour12: true }));
        commit('setLoading', false);
        return true;
      }
      commit('setLoading', false);
      return false;
    },
    getReportData: async ({ dispatch, rootState }, planArray) => {
      const { activeSite } = rootState.user;
      const { selectedAsset, selectedSubAsset } = rootState.helper;
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'assemblyoasproduction',
          payload: {
            siteid: activeSite,
            planFilter: planArray,
            lineFilter: selectedAsset,
            machineVal: selectedSubAsset,
          },
        },
        { root: true },
      );
      if (data) {
        return JSON.parse(data);
      }
      return null;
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
    agigingAndLeadTime: async ({ dispatch }, {
      productCode,
      plan,
      machineDetails,
      timestamp,
    }) => {
      if (machineDetails.sequence === 1) {
        const payload = {
          productcode: productCode,
          machinename: machineDetails.machinename,
          linename: machineDetails.linename,
          sequence: machineDetails.sequence,
          planid: plan.planid,
          partname: plan.partname,
          model: plan.model,
          customer: plan.customer,
          variant: plan.variant,
          dispatchlocation: plan.dispatchlocation,
          lastupdated: timestamp,
          timestamp,
          assetid: plan.assetid,
        };
        await dispatch('createRecord', {
          elementName: 'productaging',
          payload,
        });
      }
      if (machineDetails.sequence !== 1 && !machineDetails.isproduction) {
        await dispatch(
          'element/updateRecordByQuery',
          {
            elementName: 'productaging',
            queryParam: `?query=productcode=="${productCode}"`,
            payload: {
              machinename: machineDetails.machinename,
              linename: machineDetails.linename,
              sequence: machineDetails.sequence,
              lastupdated: timestamp,
              assetid: machineDetails.assetid,
            },
          },
          { root: true },
        );
      }
      if (machineDetails.isproduction) {
        await dispatch(
          'element/deleteRecordByQuery',
          {
            elementName: 'productaging',
            queryParam: `?query=productcode=="${productCode}"`,
          },
          { root: true },
        );
        await dispatch('createLeadTimeRecord', {
          plan,
          productCode,
          timestamp,
        });
      }
    },
    createLeadTimeRecord: async ({ dispatch }, {
      plan,
      productCode,
      timestamp,
    }) => {
      const firstMac = await dispatch('fetchPreviousMachine', 1);
      if (firstMac) {
        const cycleTimeData = await dispatch('fetchCycletimeEntry', {
          machineName: firstMac.machinename,
          productCode,
          planId: plan.planid,
        });
        if (cycleTimeData && cycleTimeData.length) {
          const { cyclestarttime } = cycleTimeData[0];
          const leadTime = timestamp - cyclestarttime;
          const payload = {
            productcode: productCode,
            linename: firstMac.linename,
            planid: plan.planid,
            partname: plan.partname,
            model: plan.model,
            customer: plan.customer,
            variant: plan.variant,
            dispatchlocation: plan.dispatchlocation,
            leadtime: leadTime,
            timestamp,
            assetid: plan.assetid,
          };
          await dispatch('createRecord', {
            elementName: 'leadtime',
            payload,
          });
        }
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
    fetchCycletimeEntry: async ({ dispatch }, { machineName, productCode }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'cycletime',
          query: `?query=machinename=="${machineName}"%26%26productcode=="${encodeURI(productCode)}"&pagesize=1&pagenumber=1`,
        },
        { root: true },
      );
      if (records && records.length) {
        return records;
      }
      return [];
    },
    fetchChildPart: async ({ dispatch, rootState }, { productCode }) => {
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
        // eslint-disable-next-line no-underscore-dangle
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
        dispatch('fetchChecklistMaster');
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
    fetchOnHoldData: async ({ dispatch }, payload) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'onhold',
          query: `?query=machinename=="${payload.machineName}"%26%26productcode=="${payload.productCode}"%26%26planid=="${payload.planId}"%26%26(status=="inProgress"%7C%7Cstatus=="onHold")`,
        },
        { root: true },
      );
      if (records && records.length) {
        return true;
      }
      return false;
    },
  },
  getters: {
    checklistToFill: ({
      productionChecklist,
    }) => {
      let checklist = productionChecklist;
      if (checklist && checklist.length) {
        // checklist = sortArray(checklist, 'parameter');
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
