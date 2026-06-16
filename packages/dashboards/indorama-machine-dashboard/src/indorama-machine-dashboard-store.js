import moment from 'moment';
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';
import dashboardConfig from './config/dashboard-config.json';
import dashboardLabels from './config/dashboard-labels.json';

const LINE_STATION_SUFFIX_REGEX = /-(in|mid|out|final)$/i;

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

const stripLineStationSuffix = (name) => (name || '').replace(LINE_STATION_SUFFIX_REGEX, '');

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
    sampling: {
      mode: sampling.mode || FALLBACK_CYCLE_TIME.sampling.mode,
      skipRecords: sampling.skipRecords || FALLBACK_CYCLE_TIME.sampling.skipRecords,
    },
  };
};

const getStationMachineName = (lineName, stationName, machineData) => {
  const fallbackMachineName = `${stripLineStationSuffix(lineName)}-${stationName}`;
  const stationMachine = (machineData || []).find((machine) => (
    machine.machinename
    && machine.machinename.toLowerCase() === fallbackMachineName.toLowerCase()
  ));

  return stationMachine ? stationMachine.machinename : fallbackMachineName;
};

const getShiftTimestamp = (currentDate, startTime) => {
  if (!currentDate || !startTime) {
    return null;
  }

  const [hr, min] = startTime.split(':');

  return moment(currentDate.toString(), 'YYYYMMDD')
    .hour(parseInt(hr, 10))
    .minute(parseInt(min, 10))
    .second(0)
    .millisecond(0)
    .valueOf();
};

const getReportData = (reportData) => {
  if (!reportData) {
    return null;
  }

  return JSON.parse(reportData).reportData;
};

const getShopfloorProduction = (machine) => (
  machine && machine.production && machine.production.length ? machine.production[0] : {}
);

const toFiniteNumber = (value) => {
  const parsedValue = Number.parseFloat(value);

  return Number.isFinite(parsedValue) ? parsedValue : null;
};

const getEfficiencyValue = (production = {}, fallback = 0) => {
  const explicitEfficiency = toFiniteNumber(
    production.productionefficiency ?? production.efficiency,
  );

  if (explicitEfficiency !== null) {
    return explicitEfficiency;
  }

  const actualQuantity = toFiniteNumber(
    production.actualquantity ?? production.planWiseActual ?? production.produced,
  );

  const targetQuantity = toFiniteNumber(
    production.stdproduction
      ?? production.targetquantity
      ?? production.targetQuantityInPlan
      ?? production.timeTarget
      ?? production.plannedquantity,
  );

  if (actualQuantity !== null && targetQuantity && targetQuantity > 0) {
    return (actualQuantity / targetQuantity) * 100;
  }

  return fallback;
};

const getActiveSiteId = (userState) => {
  if (!userState) {
    return null;
  }

  if (userState.activeSite) {
    return userState.activeSite;
  }

  if (userState.me) {
    if (userState.me.activeSiteId) {
      return userState.me.activeSiteId;
    }

    const defaultSite = (userState.me.site || []).find((site) => site.defaultFlag);

    if (defaultSite) {
      return defaultSite.id;
    }

    if (userState.me.site && userState.me.site.length) {
      return userState.me.site[0].id;
    }
  }

  return null;
};

const mapShopfloorMachine = (machine, workingTime) => {
  const production = getShopfloorProduction(machine);

  const availability = workingTime > 0
    ? Math.min(((machine.runtime || 0) / workingTime) * 100, 100)
    : 0;

  const performance = machine.performance || 0;
  const quality = machine.quality || 0;
  const oee = ((availability * performance * quality) / 10000) || 0;

  const produced = production.produced
    || production.actualquantity
    || production.planWiseActual
    || 0;

  const plannedquantity = production.plannedquantity
    || production.targetquantity
    || production.targetQuantityInPlan
    || 0;

  const timeTarget = production.timeTarget
    || production.stdproduction
    || production.targetQuantityInPlan
    || production.targetquantity
    || 0;

  const machineProduction = {
    ...production,
    produced,
    actualquantity: produced,
    planWiseActual: produced,
    plannedquantity,
    targetQuantityInPlan: plannedquantity,
    targetquantity: plannedquantity,
    stdproduction: timeTarget,
    timeTarget,
  };

  const efficiency = getEfficiencyValue(machineProduction, performance);

  return {
    machine: {
      ...machine,
      ...production,
      producedqty: produced,
      plannedquantity,
      availability,
      performance,
      quality,
      oee,
    },
    summary: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      utilisationPercent: Number(availability.toFixed(2)),
      efficiency: performance,
      qualityPercent: quality,
      oee: Number(oee.toFixed(2)),
    },
    production: {
      machinename: machine.machinename,
      machinestatus: machine.machinestatus,
      planid: production.planid || '',
      partname: production.partname || '-',
      color: production.color || '',
      planWiseActual: produced,
      actualquantity: produced,
      targetQuantityInPlan: plannedquantity,
      targetquantity: plannedquantity,
      stdproduction: timeTarget,
      productionefficiency: Number(efficiency.toFixed(2)),
      etaRead: '-',
      resinweight: '-',
      scrap: '-',
    },
    inProgressPlan: {
      planid: production.planid || '',
      partname: production.partname || '-',
      cycletime: production.cycletime || production.cycletimeinms || 0,
      cycletimeinms: production.cycletimeinms || 0,
      planstarttimestamp: production.planstarttimestamp || machine.updatedAt,
    },
  };
};

export default {
  namespaced: true,

  state: {
    machineData: null,
    machineName: null,
    config: null,
    label: null,
    error: null,
    loading: false,
    currentTime: null,
    currentShift: null,
    currentDate: null,
    shifts: [],
    currentScreen: 0,
    rowHeight: null,
    summaryData: null,
    dayStart: null,
    machinedata: [],
    energydata: [],
    downtimeparetodata: [],
    scrapparetodata: [],
    productionstatus: [],
    nextplandata: [],
    eventData: [],
    plannedEvent: [],
    currentDataArray: [],
    inProgressData: null,
    machines: [],
    timeDifference: 0,
    isLineDashboard: false,
  },

  mutations: {
    SET_MACHINE_MASTER_DATA: set('machineData'),
    SET_SELECTED_MACHINE: set('machineName'),
    SET_CONFIG: set('config'),
    SET_LABEL: set('label'),
    SET_ERROR: set('error'),
    SET_LOADING: set('loading'),
    SET_CURRENT_TIME: set('currentTime'),
    SET_CURRENT_SHIFT: set('currentShift'),
    SET_CURRENT_DATE: set('currentDate'),
    SET_SHIFTS: set('shifts'),
    SET_CURRENT_SCREEN: set('currentScreen'),
    SET_ROW_HEIGHT: set('rowHeight'),
    SET_SUMMARY_DATA: set('summaryData'),
    SET_DAY_START: set('dayStart'),
    SET_MACHINE_DATA: set('machinedata'),
    SET_ENERGY_DATA: set('energydata'),
    SET_DOWNTIME_DATA: set('downtimeparetodata'),
    SET_SCRAP_DATA: set('scrapparetodata'),
    SET_PRODUCTIONSTATUS_DATA: set('productionstatus'),
    SET_NEXTPLAN_DATA: set('nextplandata'),
    SET_EVENT_DATA: set('eventData'),
    SET_CYCLETIME_DATA_ARRAY: set('currentDataArray'),
    SET_INPROGRESS_PLAN_DATA: set('inProgressData'),
    SET_MACHINES: set('machines'),
    SET_TIME_DIFFERENCE: set('timeDifference'),
    SET_PLANNED_EVENT: set('plannedEvent'),
    SET_DASHBOARD_TYPE: set('isLineDashboard'),
  },

  actions: {
    async GET_MACHINE_MASTER_DATA({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
          query: '?sortquery=sequence==1',
        },
        { root: true },
      );

      if (records && records.length) {
        commit('SET_MACHINE_MASTER_DATA', records);
        return;
      }

      throw new Error('machine');
    },

    SET_DEFAULT_SELECTION({ commit, state }, machine) {
      if (machine) {
        commit('SET_SELECTED_MACHINE', machine);
      } else if (state.machineData && state.machineData.length) {
        if (state.isLineDashboard) {
          commit('SET_SELECTED_MACHINE', stripLineStationSuffix(state.machineData[0].machinename));
        } else {
          commit('SET_SELECTED_MACHINE', state.machineData[0].machinename);
        }
      }
    },

    async GET_DASHBOARD_DATA({
      dispatch, commit, state, getters,
    }) {
      commit('SET_LOADING', true);
      commit('SET_ERROR', null);

      try {
        if (!state.config) {
          await dispatch('GET_CONFIG');
        }

        await dispatch('GET_LABEL');

        await Promise.all([
          dispatch('GET_SHIFTS'),
          dispatch('GET_BUSINESS_TIME'),
        ]);

        if (!getters.shiftStartTimestamp) {
          throw new Error('shiftstart');
        }

        commit('SET_DAY_START', getters.shiftStartTime);

        await dispatch('GET_MACHINE_DATA');

        await Promise.all([
          dispatch('GET_CYCLETIME_DATA'),
          dispatch('GET_DOWNTIME_DATA'),
          dispatch('GET_SCRAP_DATA'),
          dispatch('GET_PRODUCTIONSTATUS_DATA'),
        ]);
      } catch (error) {
        commit('SET_ERROR', error.message || 'Failed to load dashboard data');
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async GET_CONFIG({ commit }) {
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
    },

    async GET_LABEL({ commit }) {
      commit('SET_LABEL', dashboardLabels);
    },

    async GET_SHIFTS({ commit, dispatch }) {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'businesshours',
          query: '?sortquery=sortindex==1',
        },
        { root: true },
      );

      if (records && records.length) {
        commit('SET_SHIFTS', records);
        return true;
      }

      return false;
    },

    async GET_SERVER_TIME({ commit }) {
      const { data } = await HourService.getCurrentTime();

      if (data && data.results) {
        commit('SET_CURRENT_TIME', data.results);
        return data.results;
      }

      return null;
    },

    async GET_BUSINESS_TIME({ commit, dispatch }) {
      const serverTime = await dispatch('GET_SERVER_TIME');

      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );

        if (data) {
          commit('SET_CURRENT_SHIFT', data.shiftName);
          commit('SET_CURRENT_DATE', +data.date);
          commit('SET_TIME_DIFFERENCE', Date.now() - serverTime);
          dispatch('updateServerTime');
          return true;
        }
      }

      return false;
    },

    updateServerTime({ dispatch, commit, state }) {
      setTimeout(() => {
        commit('SET_CURRENT_TIME', Date.now() + state.timeDifference);
        dispatch('updateServerTime');
      }, 1000);
    },

    async GET_AVAILABLE_TIME({ state, getters }) {
      const now = state.currentTime;
      const { shiftStartTimestamp } = getters;

      const { data } = await HourService.getNonWorkingTime(shiftStartTimestamp, now);

      if (data) {
        return now - shiftStartTimestamp - data.results;
      }

      return now - shiftStartTimestamp;
    },

    async GET_MACHINE_DATA({
      commit, dispatch, state, rootState,
    }) {
      let activeSite = getActiveSiteId(rootState.user);

      if (!activeSite) {
        await dispatch('user/getMe', null, { root: true });
        activeSite = getActiveSiteId(rootState.user);
      }

      if (!activeSite) {
        throw new Error('activeSite');
      }

      const payload = {
        siteid: activeSite,
        dateVal: state.currentDate,
        shiftVal: state.currentShift,
        machinecell: null,
      };

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload,
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('shiftliveshopfloor');
      }

      const { machines = [] } = JSON.parse(reportData);

      if (!machines.length) {
        throw new Error('machines');
      }

      commit('SET_MACHINES', machines);
      commit('SET_MACHINE_MASTER_DATA', machines);

      const selectedMachine = machines.find((machine) => (
        machine.machinename === state.machineName
        || stripLineStationSuffix(machine.machinename) === state.machineName
      )) || machines[0];

      const selectedMachineName = state.isLineDashboard
        ? stripLineStationSuffix(selectedMachine.machinename)
        : selectedMachine.machinename;

      if (selectedMachineName !== state.machineName) {
        commit('SET_SELECTED_MACHINE', selectedMachineName);
      }

      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachine, workingTime);

      commit('SET_MACHINE_DATA', mappedMachine.machine);
      commit('SET_SUMMARY_DATA', mappedMachine.summary);
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);
      commit('SET_INPROGRESS_PLAN_DATA', mappedMachine.inProgressPlan);
      commit('SET_NEXTPLAN_DATA', null);
    },

    async GET_PRODUCTIONSTATUS_DATA({
      commit, dispatch, state,
    }) {
      const selectedMachine = (state.machines || []).find((machine) => (
        machine.machinename === state.machineName
        || stripLineStationSuffix(machine.machinename) === state.machineName
      ));

      if (!selectedMachine) {
        return false;
      }

      const workingTime = await dispatch('GET_AVAILABLE_TIME');
      const mappedMachine = mapShopfloorMachine(selectedMachine, workingTime);

      commit('SET_SUMMARY_DATA', {
        ...(state.summaryData || {}),
        machinestatus: mappedMachine.production.machinestatus || state.summaryData?.machinestatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', mappedMachine.production);
      commit('SET_NEXTPLAN_DATA', null);

      return true;
    },

    async GET_CYCLETIME_DATA({
      commit, dispatch, state, getters,
    }) {
      const cycleTimeConfig = getCycleTimeConfig(state.config);
      const stations = getProductionStations(state.config);
      const stationName = stations[cycleTimeConfig.queryStation];

      const cycleMachineName = state.isLineDashboard && stationName
        ? getStationMachineName(state.machineName, stationName, state.machineData)
        : state.machineName;

      const purgedQuery = typeof cycleTimeConfig.purged === 'boolean'
        ? `%26%26purged==${cycleTimeConfig.purged}`
        : '';

      const planIdQuery = state.inProgressData && state.inProgressData.planid
        ? `%26%26planid=="${state.inProgressData.planid}"`
        : '';

      const queryParam = `?query=machinename=="${cycleMachineName}"${planIdQuery}${purgedQuery}&datefrom=${getters.shiftStartTimestamp}&sortquery=createdTimestamp==1`;

      const data = await dispatch(
        'element/getRecordsByTags',
        {
          elementName: 'cycletime',
          queryParam,
          request: { tags: [cycleTimeConfig.tag] },
        },
        { root: true },
      );

      if (!(data && data.results && data.results.length)) {
        throw new Error('cycletime');
      }

      commit('SET_CYCLETIME_DATA_ARRAY', data.results);
    },

    async GET_DOWNTIME_DATA({
      commit, dispatch, state, getters,
    }) {
      const stations = getProductionStations(state.config);

      const inputMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.input, state.machineData)
        : state.machineName;

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'downtimeparetograph',
          payload: {
            startdate: getters.monthStartTimestamp,
            enddate: state.currentTime,
            machineval: `{${inputMachineName}}`,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('downtime');
      }

      commit('SET_DOWNTIME_DATA', getReportData(reportData));
    },

    async GET_SCRAP_DATA({
      commit, dispatch, state, getters,
    }) {
      const stations = getProductionStations(state.config);

      const scrapMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.scrap, state.machineData)
        : state.machineName;

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'rejectionparetoreport',
          payload: {
            startdate: getters.monthStartTimestamp,
            enddate: state.currentTime,
            machineval: `{${scrapMachineName}}`,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('scrap');
      }

      commit('SET_SCRAP_DATA', getReportData(reportData));
    },

  },

  getters: {
    activeShiftConfig: ({ shifts, currentShift }) => (
      shifts.find((shift) => (
        shift.shift === currentShift
        || shift.shiftname === currentShift
        || shift.shiftdescription === currentShift
      )) || null
    ),

    shiftStartTime: (_, { activeShiftConfig }) => activeShiftConfig?.starttime || null,

    shiftStartTimestamp: ({ currentDate }, { shiftStartTime }) => (
      getShiftTimestamp(currentDate, shiftStartTime)
    ),

    monthStartTimestamp: (_, { shiftStartTimestamp, shiftStartTime }) => {
      if (!shiftStartTimestamp || !shiftStartTime) {
        return null;
      }

      const startOfMonth = `${moment(shiftStartTimestamp)
        .startOf('month')
        .format('DD-MM-YYYY')}:${shiftStartTime}`;

      return moment(startOfMonth, 'DD-MM-YYYY:HH:mm:ss').valueOf();
    },

    title: ({ config }) => getDashboard(config).title || null,
    polling: ({ config }) => getDashboard(config).pollinginMs || null,
    slideShow: ({ config }) => getDashboard(config).slideShowinMs || null,
    noOfScreens: ({ config }) => (getDashboard(config).layoutGrid || []).length || 1,
    layouts: ({ config }) => getDashboard(config).layoutGrid || [],
    toolbarPosition: ({ config }) => ((getDashboard(config).toolbar || {}).position) || null,
    toolbarItems: ({ config }) => ((getDashboard(config).toolbar || {}).widgets) || [],
  },
};
