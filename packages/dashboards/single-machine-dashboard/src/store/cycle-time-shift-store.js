import moment from 'moment';
import {
  getDummyCycleTimeRecords,
  isDummyDataEnabled,
} from '../service/dummy-data.service';
import {
  getSelectedDashboardMachines,
  getStationMachineName,
} from '../utils/machine.util';

const FALLBACK_PRODUCTION_STATIONS = {
  input: 'in',
  output: 'out',
  scrap: 'out',
};

const FALLBACK_CYCLE_TIME = {
  tag: 'cycletimeinms',
  valueField: 'cycletimeinms',
  displayDivisor: 1000,
  queryStation: 'machine',
  purged: false,
  sampling: {
    mode: 'byCycleTime',
    skipRecords: 20,
  },
};

const getDashboard = (config) => (config && config.dashboard ? config.dashboard : {});

const getProductionStations = (config) => {
  const dashboard = getDashboard(config);
  const layoutGrid = dashboard.layoutGrid || [];
  const widgets = layoutGrid.reduce((allWidgets, layout) => (
    allWidgets.concat(layout.widgets || [])
  ), []);

  const productionWidget = widgets.find((widget) => (
    widget.widgetType === 'production'
    || widget.widgetName === 'PRODUCTION STATUS'
    || widget.widgetName === 'PRODUCTION STATUS - Shift'
  ));

  const widgetStations = productionWidget && productionWidget.productionStations
    ? productionWidget.productionStations
    : {};

  const stations = dashboard.productionStations || widgetStations;

  return {
    input: stations.input || FALLBACK_PRODUCTION_STATIONS.input,
    output: stations.output || FALLBACK_PRODUCTION_STATIONS.output,
    scrap: stations.scrap || FALLBACK_PRODUCTION_STATIONS.scrap,
  };
};

const getCycleTimeConfig = (config) => {
  const cycleTime = getDashboard(config).cycleTime || {};
  const sampling = cycleTime.sampling || {};

  return {
    tag: cycleTime.tag || FALLBACK_CYCLE_TIME.tag,
    valueField: cycleTime.valueField || cycleTime.tag || FALLBACK_CYCLE_TIME.valueField,
    displayDivisor: cycleTime.displayDivisor || FALLBACK_CYCLE_TIME.displayDivisor,
    queryStation: cycleTime.queryStation || FALLBACK_CYCLE_TIME.queryStation,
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

const getCycleMachineName = ({
  dashboardState,
  cycleTimeConfig,
  stations,
}) => {
  const stationName = stations[cycleTimeConfig.queryStation];
  const { productionMachine } = getSelectedDashboardMachines(
    dashboardState.machineData,
    dashboardState,
  );

  if (dashboardState.isLineDashboard && cycleTimeConfig.queryStation === 'machine') {
    return productionMachine?.machinename || dashboardState.machineName;
  }

  return dashboardState.isLineDashboard && stationName
    ? getStationMachineName(
      dashboardState.machineName,
      stationName,
      dashboardState.machineData,
    )
    : dashboardState.machineName;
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
      const stations = getProductionStations(dashboardState.config);
      const cycleMachineName = getCycleMachineName({
        dashboardState,
        cycleTimeConfig,
        stations,
      });
      const cycleMachine = (dashboardState.machineData || []).find((machine) => (
        machine.machinename === cycleMachineName
      )) || dashboardState.machinedata || {};
      const planid = dashboardState.inProgressData?.planid
        || productionstatus?.planid
        || dashboardState.machinedata?.planid;

      if (!planid) {
        commit('SET_CYCLETIME_DATA_ARRAY', []);
        return false;
      }

      const startdate = rootGetters['singleMachineDashboard/shiftStartTimestamp'];
      const date = Number(moment(startdate).format('YYYYMMDD'));
      const purgeQuery = Number(cycleMachine.assetid) === 2
        && typeof cycleTimeConfig.purged === 'boolean'
        ? `%26%26purge==${cycleTimeConfig.purged}`
        : '';
      const queryParam = `?query=machinename==%22${cycleMachineName}%22%26%26planid==%22${planid}%22${purgeQuery}%26%26date==${date}&sortquery=createdTimestamp==1&pagenumber=${cycleTimeConfig.pageNumber}&pagesize=${cycleTimeConfig.pageSize}`;

      const data = isDummyDataEnabled(dashboardState.config)
        ? getDummyCycleTimeRecords(cycleTimeConfig.tag)
        : await dispatch(
          'element/getRecordsByTags',
          {
            elementName: 'cycletime',
            queryParam,
            payload: {
              tags: dashboardState.isLineDashboard
                ? [cycleTimeConfig.tag, 'speed']
                : [cycleTimeConfig.tag],
            },
          },
          { root: true },
        );

      const cycleTimeRecords = Array.isArray(data) ? data : data?.results || [];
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
      return true;
    },
  },
};
