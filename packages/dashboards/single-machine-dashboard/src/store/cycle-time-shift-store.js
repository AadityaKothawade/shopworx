import moment from 'moment';
import { getSelectedDashboardMachines } from '../utils/machine.util';

const FALLBACK_CYCLE_TIME = {
  tag: 'cycletimeinms',
  valueField: 'cycletimeinms',
  displayDivisor: 1000,
  purged: false,
  sampling: {
    mode: 'byCycleTime',
    skipRecords: 20,
  },
};

const getDashboard = (config) => (config && config.dashboard ? config.dashboard : {});

const getCycleTimeConfig = (config) => {
  const cycleTime = getDashboard(config).cycleTime || {};
  const sampling = cycleTime.sampling || {};

  return {
    tag: cycleTime.tag || FALLBACK_CYCLE_TIME.tag,
    valueField: cycleTime.valueField || cycleTime.tag || FALLBACK_CYCLE_TIME.valueField,
    displayDivisor: cycleTime.displayDivisor || FALLBACK_CYCLE_TIME.displayDivisor,
    purged: Object.prototype.hasOwnProperty.call(cycleTime, 'purged')
      ? cycleTime.purged
      : null,
    pageNumber: cycleTime.pageNumber,
    pageSize: cycleTime.pageSize,
    sampling: {
      mode: sampling.mode || FALLBACK_CYCLE_TIME.sampling.mode,
      skipRecords: sampling.skipRecords || FALLBACK_CYCLE_TIME.sampling.skipRecords,
    },
  };
};

const getCycleMachineName = (dashboardState) => {
  const { productionMachine } = getSelectedDashboardMachines(
    dashboardState.machineData,
    dashboardState,
  );

  if (dashboardState.isLineDashboard) {
    return productionMachine?.machinename || dashboardState.machineName;
  }

  return dashboardState.machineName;
};

const sampleCycleTimeRecords = (records, cycleTimeConfig) => {
  const cycleTimeRecords = records.slice();

  if (cycleTimeRecords[cycleTimeRecords.length - 1]?.[cycleTimeConfig.valueField] === 0) {
    cycleTimeRecords.pop();
  }

  const displayDivisor = Number(cycleTimeConfig.displayDivisor) || 1000;
  const skipRecords = Number(cycleTimeConfig.sampling?.skipRecords) || 1;
  const sampledCycleTimeRecords = [];

  for (let index = 0; index < cycleTimeRecords.length; index += skipRecords) {
    const record = cycleTimeRecords[index];
    if (!record) {
      break;
    }

    const cycleTimeValue = record[cycleTimeConfig.valueField];
    const cycleTimeRounded = Math.round(
      (1000 * cycleTimeValue) / displayDivisor,
    ) / 1000;

    sampledCycleTimeRecords.push({
      ...record,
      cycletime: cycleTimeRounded,
    });
  }

  return sampledCycleTimeRecords;
};

export default {
  namespaced: true,

  state: {
    currentDataArray: [],
  },

  mutations: {
    SET_CYCLETIME_DATA_ARRAY(state, payload) {
      state.currentDataArray = payload;
    },
  },

  actions: {
    async GET_CYCLETIME_DATA({
      commit,
      dispatch,
      rootState,
      rootGetters,
    }) {
      const dashboardState = rootState.singleMachineDashboard || {};
      const productionstatus = dashboardState.productionStatus?.productionstatus
        || dashboardState.productionstatus
        || null;
      const cycleTimeConfig = getCycleTimeConfig(dashboardState.config);
      const sampleConfig = dashboardState.isLineDashboard
        ? { ...cycleTimeConfig, valueField: 'speed', displayDivisor: 1 }
        : cycleTimeConfig;
      const cycleMachineName = getCycleMachineName(dashboardState);
      const cycleMachine = (dashboardState.machineData || []).find((machine) => (
        machine.machinename === cycleMachineName
      )) || dashboardState.machinedata || {};
      const cycleProduction = Array.isArray(cycleMachine.production)
        ? cycleMachine.production[0]
        : null;
      const planid = dashboardState.inProgressData?.planid
        || productionstatus?.planid
        || cycleMachine.planid
        || cycleProduction?.planid;

      console.log('cycleTime request inputs', {
        cycleMachineName,
        cycleMachine,
        cycleMachineKeys: Object.keys(cycleMachine || {}),
        cycleMachineProduction: cycleMachine.production,
        cycleProduction,
        planid,
        inProgressData: dashboardState.inProgressData,
        productionstatus,
        productionstatusKeys: Object.keys(productionstatus || {}),
        currentShift: dashboardState.currentShift,
        shiftStartTimestamp: rootGetters['singleMachineDashboard/shiftStartTimestamp'],
      });

      if (!planid) {
        console.log('cycleTime request skipped: missing planid');
        commit('SET_CYCLETIME_DATA_ARRAY', []);
        return false;
      }

      const startdate = rootGetters['singleMachineDashboard/shiftStartTimestamp'];
      const date = Number(moment(startdate).format('YYYYMMDD'));
      const purgeQuery = Number(cycleMachine.assetid) === 2
        && typeof cycleTimeConfig.purged === 'boolean'
        ? `%26%26purge==${cycleTimeConfig.purged}`
        : '';
      const tags = dashboardState.isLineDashboard
        ? [cycleTimeConfig.tag, 'speed']
        : [cycleTimeConfig.tag];
      const pageSize = Number(cycleTimeConfig.pageSize) || 100;
      let pageNumber = Number(cycleTimeConfig.pageNumber) || 1;
      let cycleTimeRecords = [];
      let hasMoreRecords = true;

      while (hasMoreRecords) {
        const queryParam = `?query=machinename==%22${cycleMachineName}%22%26%26planid==%22${planid}%22${purgeQuery}%26%26date==${date}%26%26shiftName==%22${dashboardState.currentShift}%22&sortquery=createdTimestamp==1&pagenumber=${pageNumber}&pagesize=${pageSize}`;

        console.log('cycleTime request', {
          elementName: 'cycletime',
          pageNumber,
          pageSize,
          queryParam,
          tags,
        });

        // Fetch pages in order so the final chart data stays sorted by createdTimestamp.
        // eslint-disable-next-line no-await-in-loop
        const data = await dispatch(
          'element/getRecordsByTags',
          {
            elementName: 'cycletime',
            queryParam,
            payload: {
              tags,
            },
          },
          { root: true },
        );

        const pageRecords = Array.isArray(data) ? data : data?.results || [];
        cycleTimeRecords = cycleTimeRecords.concat(pageRecords);
        hasMoreRecords = pageRecords.length === pageSize;
        pageNumber += 1;
      }

      const recordsToSample = dashboardState.isLineDashboard
        ? cycleTimeRecords.filter((record) => Number(record.speed) > 0)
        : cycleTimeRecords;

      if (!recordsToSample.length) {
        commit('SET_CYCLETIME_DATA_ARRAY', []);
        return false;
      }

      commit('SET_CYCLETIME_DATA_ARRAY', sampleCycleTimeRecords(
        recordsToSample,
        sampleConfig,
      ));
      console.log('cycletime', cycleTimeRecords);
      return true;
    },
  },
};
