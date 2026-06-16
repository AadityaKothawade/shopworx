import moment from 'moment';
import { set } from '@shopworx/services/util/store.helper';
import ApiService from '@shopworx/services/api/api.service';
import dashboardConfig from './config/dashboard-config.json';
import dashboardLabels from './config/dashboard-labels.json';
import dummyMachineOee from './dummy-data/Json_Files/machineoee.json';
import dummyProductionStatus from './dummy-data/Json_Files/productionstatus.json';
import dummyNextPlan from './dummy-data/Json_Files/nextplan.json';
import dummyEnergy from './dummy-data/Json_Files/energy.json';
import dummyEventData from './dummy-data/Json_Files/eventdata.json';
import dummyCycleTime from './dummy-data/Json_Files/cycletimeperformance.json';
import dummyDowntime from './dummy-data/Json_Files/downtimepareto.json';
import dummyScrap from './dummy-data/Json_Files/scrappareto.json';
import dummyMachineStatus from './dummy-data/Json_Files/machinestatus.json';

const reqConfig = { timeout: 45000 };
const LINE_STATION_SUFFIX_REGEX = /-(in|mid|out|final)$/i;
const DUMMY_MACHINE_DATA = [
  { machinename: 'IMH-01', linename: 'IMH-01' },
];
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
  const widgets = layoutGrid.reduce((allWidgets, layout) => allWidgets
    .concat(layout.widgets || []), []);
  const productionWidget = widgets.find((widget) => (
    widget.widgetType === 'production'
    || widget.widgetName === 'PRODUCTION STATUS'
    || widget.widgetName === 'PRODUCTION STATUS - Shift'
  ));
  const widgetStations = productionWidget
    && productionWidget.productionStations ? productionWidget.productionStations : {};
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
    purged: Object.prototype.hasOwnProperty.call(cycleTime, 'purged') ? cycleTime.purged : null,
    sampling: {
      mode: sampling.mode || FALLBACK_CYCLE_TIME.sampling.mode,
      skipRecords: sampling.skipRecords || FALLBACK_CYCLE_TIME.sampling.skipRecords,
    },
  };
};
const getStationMachineName = (lineName, stationName, machineData) => {
  const fallbackMachineName = `${lineName}-${stationName}`;
  const stationMachine = (machineData || []).find((machine) => (
    machine.machinename && machine.machinename.toLowerCase() === fallbackMachineName.toLowerCase()
  ));
  return stationMachine ? stationMachine.machinename : fallbackMachineName;
};
const isSameMachine = (machineName, expectedMachineName) => (
  machineName && expectedMachineName
  && machineName.toLowerCase() === expectedMachineName.toLowerCase()
);
const getApiQuerySuffix = (customerId, userId, queryParams = '') => (
  `?customerid=${customerId}&userid=${userId}${queryParams}`
);
const getElement = (elementName, customerId, userId, queryParams = '') => (
  ApiService.get(
    `/server/elements/${elementName}/records${getApiQuerySuffix(customerId, userId, queryParams)}`,
    reqConfig,
  )
);
const getElementRecords = (elementName, customerId, userId, postData, queryParams = '') => (
  ApiService.post(
    `/server/elements/${elementName}/getrecords${getApiQuerySuffix(customerId, userId, queryParams)}`,
    postData,
    reqConfig,
  )
);
const getReport = (reportName, customerId, userId, postData, queryParams = '') => (
  ApiService.post(
    `/server/executereport/${reportName}${getApiQuerySuffix(customerId, userId, queryParams)}`,
    postData,
    reqConfig,
  )
);
const getServerElement = (elementName, customerId, userId, queryParams = '') => (
  ApiService.get(
    `/server/${elementName}${getApiQuerySuffix(customerId, userId, queryParams)}`,
    reqConfig,
  )
);
const buildDummyProductionStatus = () => {
  const record = (dummyProductionStatus.reportData || [])[0] || {};
  const machineName = record.machinename || 'IMH-01';
  const partname = record.product || 'ABC';
  const actualqty = record.actualqty || 300;
  const target = record.target || 500;
  return {
    machinename: `${machineName}-out`,
    partname,
    planWiseActual: actualqty,
    targetQuantityInPlan: target,
    actualquantity: actualqty,
    calculatedtarget: target + 50,
    targetquantity: target,
    stdproduction: target + 50,
    machinestatus: 'UP',
    eta: Math.floor((Date.now() + (3 * 60 * 60 * 1000)) / 1000),
    resinweight: '12 MT',
    scrap: '18 / 4%',
  };
};
const buildDummyCycleTime = () => {
  const start = moment().startOf('day').add(8, 'hours');
  return (dummyCycleTime.reportData || []).map((item, index) => ({
    createdTimestamp: start.clone().add(index, 'hours').format('DD-MM-YYYY:HH:mm:ss'),
    cycletime: item.cycletime,
  }));
};
const buildDummyTimeline = () => {
  const start = moment().startOf('day').add(8, 'hours');
  return (dummyEventData.reportData || []).map((item, index) => {
    const from = start.clone().add(index, 'hours').valueOf();
    const to = start.clone().add(index + 1, 'hours').valueOf();
    return {
      start: from,
      end: to,
      reason: item.name || 'Running',
      duration: to - from,
    };
  });
};

export default {
  namespaced: true,
  state: {
    userId: null,
    customerId: null,
    shop: null,
    machineData: null,
    machineName: null,
    config: null,
    label: null,
    error: null,
    serverTime: null,
    currentScreen: 0,
    rowHeight: null,
    currentShift: null,
    allShift: null,
    summaryData: null,
    shiftStart: null,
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
    timeDifference: 0,
    isLineDashboard: false,
    loading: false,
    usingDummyData: false,
  },
  mutations: {
    SET_USER_ID: set('userId'),
    SET_CUSTOMER_ID: set('customerId'),
    SET_MACHINE_MASTER_DATA: set('machineData'),
    SET_SELECTED_MACHINE: set('machineName'),
    SET_CONFIG: set('config'),
    SET_LABEL: set('label'),
    SET_ERROR: set('error'),
    SET_SERVER_TIME: set('serverTime'),
    SET_CURRENT_SCREEN: set('currentScreen'),
    SET_ROW_HEIGHT: set('rowHeight'),
    SET_CURRENT_SHIFT: set('currentShift'),
    SET_ALL_SHIFT: set('allShift'),
    SET_SUMMARY_DATA: set('summaryData'),
    SET_MACHINE_DATA: set('machinedata'),
    SET_SHIFT_MASTER_DATA: set('shiftStart'),
    SET_DAY_START: set('dayStart'),
    SET_ENERGY_DATA: set('energydata'),
    SET_DOWNTIME_DATA: set('downtimeparetodata'),
    SET_SCRAP_DATA: set('scrapparetodata'),
    SET_PRODUCTIONSTATUS_DATA: set('productionstatus'),
    SET_NEXTPLAN_DATA: set('nextplandata'),
    SET_EVENT_DATA: set('eventData'),
    SET_CYCLETIME_DATA_ARRAY: set('currentDataArray'),
    SET_INPROGRESS_PLAN_DATA: set('inProgressData'),
    SET_TIME_DIFFERENCE: set('timeDifference'),
    SET_PLANNED_EVENT: set('plannedEvent'),
    SET_DASHBOARD_TYPE: set('isLineDashboard'),
    SET_LOADING: set('loading'),
    SET_USING_DUMMY_DATA: set('usingDummyData'),
  },
  actions: {
    async GET_MACHINE_MASTER_DATA({ commit, state }) {
      const { customerId, userId } = state;
      try {
        const { data } = await getElement(
          'machine',
          customerId,
          userId,
          '&sortquery=shiftnumber==1',
        );
        if (data && data.results) {
          commit('SET_MACHINE_MASTER_DATA', data.results);
          return;
        }
      } catch (e) {
        // fall back below
      }
      commit('SET_MACHINE_MASTER_DATA', DUMMY_MACHINE_DATA);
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

    async GET_DASHBOARD_DATA({ dispatch, commit, state }) {
      commit('SET_LOADING', true);
      commit('SET_ERROR', null);
      commit('SET_USING_DUMMY_DATA', false);
      try {
        if (!state.config) {
          await dispatch('GET_CONFIG');
        }
        await dispatch('GET_LABEL');
        await Promise.all([
          dispatch('GET_SERVER_TIME'),
          dispatch('GET_CURRENT_SHIFT'),
          dispatch('GET_ALL_SHIFT'),
        ]);
        await Promise.all([
          dispatch('GET_SHIFT_MASTER_DATA'),
          dispatch('GET_MACHINE_DATA'),
        ]);
        await dispatch('GET_INPROGRESS_PLAN_DATA');
        await Promise.all([dispatch('GET_CYCLETIME_DATA'), dispatch('GET_ENERGY_DATA')]);
        await Promise.all([dispatch('GET_DOWNTIME_DATA'), dispatch('GET_SCRAP_DATA')]);
        await dispatch('GET_PRODUCTIONSTATUS_DATA');
      } catch (error) {
        await dispatch('LOAD_DUMMY_DATA');
      }
      commit('SET_LOADING', false);
    },

    async LOAD_DUMMY_DATA({ commit, state }) {
      const selectedMachine = state.machineName || 'IMH-01';
      const dummyMachine = (dummyMachineOee.reportData || [])[0] || {};
      const productionstatus = buildDummyProductionStatus();
      const dayStart = moment().startOf('day').add(8, 'hours');

      commit('SET_USING_DUMMY_DATA', true);
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_LABEL', dashboardLabels);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
      commit('SET_SERVER_TIME', Date.now());
      commit('SET_CURRENT_SHIFT', {
        shiftName: 'A',
        shiftdescription: 'Shift A',
        starttimestamp: dayStart.valueOf(),
      });
      commit('SET_ALL_SHIFT', {
        shiftName: 'A',
        shiftdescription: 'Shift A',
        starttimestamp: dayStart.valueOf(),
      });
      commit('SET_SHIFT_MASTER_DATA', { starttime: '08:00:00' });
      commit('SET_DAY_START', '08:00');
      commit('SET_MACHINE_DATA', {
        machinename: selectedMachine,
        utilization: dummyMachine.utilization || '80 %',
        efficiency: dummyMachine.efficiency || '67 %',
        quality: dummyMachine.quality || '98 %',
        oee: dummyMachine.oee || 98,
        resin: 12,
        scrap: 18,
        scrapPercent: 4,
      });
      commit('SET_INPROGRESS_PLAN_DATA', {
        planid: 'PLAN-001',
        partname: productionstatus.partname,
        cycletime: 45,
        cycletimeinms: 45000,
        planstarttimestamp: dayStart.valueOf(),
      });
      commit('SET_CYCLETIME_DATA_ARRAY', buildDummyCycleTime());
      commit('SET_ENERGY_DATA', dummyEnergy.reportData || []);
      commit('SET_DOWNTIME_DATA', (dummyDowntime.reportData || []).map((item) => ({
        reason: item.reason,
        totaldowntimeinhour: item.downtimeinmin,
        cumulativedowntime: item.downtimepercentage,
      })));
      commit('SET_SCRAP_DATA', (dummyScrap.reportData || []).map((item) => ({
        defect: item.rejreason,
        totalrejection: item.rejectionqty,
        cumulativerejection: item.rejectionpercentage,
      })));
      commit('SET_PRODUCTIONSTATUS_DATA', productionstatus);
      commit('SET_SUMMARY_DATA', {
        machinename: selectedMachine,
        machinestatus: ((dummyMachineStatus.reportData || [])[0] || {}).machinestatus || 'RUNNING',
        utilisationPercent: 80,
        efficiency: 67,
        qualityPercent: 98,
        oee: 98,
      });
      commit('SET_NEXTPLAN_DATA', {
        machinename: selectedMachine,
        partname: ((dummyNextPlan.reportData || [])[0] || {}).nextproduct || 'XYZ',
        targetquantity: ((dummyNextPlan.reportData || [])[0] || {}).planquantity || 255,
      });
      commit('SET_EVENT_DATA', buildDummyTimeline());
      commit('SET_PLANNED_EVENT', [
        {
          partname: productionstatus.partname,
          pStart: dayStart.valueOf(),
          pEnd: dayStart.clone().add(8, 'hours').valueOf(),
          duration: 8 * 60 * 60 * 1000,
          color: '#038F33',
        },
        {
          partname: ((dummyNextPlan.reportData || [])[0] || {}).nextproduct || 'XYZ',
          pStart: dayStart.clone().add(8, 'hours').valueOf(),
          pEnd: dayStart.clone().add(12, 'hours').valueOf(),
          duration: 4 * 60 * 60 * 1000,
          color: '#ffc107',
        },
      ]);
      commit('SET_ERROR', null);
    },

    async GET_CONFIG({ commit }) {
      commit('SET_CONFIG', dashboardConfig);
      commit('SET_DASHBOARD_TYPE', !!getDashboard(dashboardConfig).lineDashboard);
    },

    async GET_LABEL({ commit }) {
      commit('SET_LABEL', dashboardLabels);
    },

    async GET_SERVER_TIME({ dispatch, commit, state }) {
      const { data } = await getServerElement('servertime', state.customerId, state.userId);
      if (!(data && data.results)) {
        throw new Error('servertime');
      }
      commit('SET_SERVER_TIME', data.results);
      commit('SET_TIME_DIFFERENCE', Date.now() - data.results);
      dispatch('updateServerTime');
    },

    updateServerTime({ dispatch, commit, state }) {
      setTimeout(() => {
        commit('SET_SERVER_TIME', Date.now() + state.timeDifference);
        dispatch('updateServerTime');
      }, 1000);
    },

    async GET_CURRENT_SHIFT({ commit, state }) {
      const { data } = await getServerElement('shiftfortimestamp', state.customerId, state.userId);
      if (!(data && data.results && data.results.length)) {
        throw new Error('shift');
      }
      commit('SET_CURRENT_SHIFT', data.results[0]);
    },

    async GET_ALL_SHIFT({ commit, state }) {
      const { data } = await getServerElement('shifts', state.customerId, state.userId);
      if (!(data && data.results && data.results.length)) {
        throw new Error('shifts');
      }
      commit('SET_ALL_SHIFT', data.results[0]);
    },

    async GET_SHIFT_MASTER_DATA({ commit, state }) {
      const { data } = await getElement(
        'shift',
        state.customerId,
        state.userId,
        '&sortquery=shiftnumber==1',
      );
      if (!(data && data.results && data.results.length)) {
        throw new Error('shiftmaster');
      }
      commit('SET_SHIFT_MASTER_DATA', data.results[0]);
    },

    async GET_MACHINE_DATA({ commit, state }) {
      const productionStations = getProductionStations(state.config);
      const inputMachineName = getStationMachineName(
        state.machineName,
        productionStations.input,
        state.machineData,
      );
      const outputMachineName = getStationMachineName(
        state.machineName,
        productionStations.output,
        state.machineData,
      );
      const postReq = state.isLineDashboard
        ? {
          startdate: state.currentShift.starttimestamp,
          enddate: state.serverTime,
          machine1val: `{${inputMachineName}}`,
          machine2val: `{${outputMachineName}}`,
        }
        : {
          startdate: state.currentShift.starttimestamp,
          enddate: state.serverTime,
          machineval: `{${state.machineName}}`,
        };
      const { data } = await getReport(
        'dbdMachineOEE',
        state.customerId,
        state.userId,
        postReq,
        '&all=true',
      );
      if (!data) {
        throw new Error('machineoee');
      }
      commit('SET_MACHINE_DATA', JSON.parse(data.reportData).reportData[0]);
    },

    async GET_INPROGRESS_PLAN_DATA({ commit, state }) {
      const productionStations = getProductionStations(state.config);
      const outputMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, productionStations.output, state.machineData)
        : state.machineName;
      const query = `&query=planstatus=="In Progress"%26%26machinename=="${outputMachineName}"
        &pagesize=1&pagenumber=1`;
      const { data } = await getElement('planning', state.customerId, state.userId, query);
      if (!(data && data.results && data.results.length)) {
        throw new Error('inprogress');
      }
      commit('SET_INPROGRESS_PLAN_DATA', data.results[0]);
    },

    async GET_CYCLETIME_DATA({ commit, state }) {
      const cycleTimeConfig = getCycleTimeConfig(state.config);
      const stations = getProductionStations(state.config);
      const stationName = stations[cycleTimeConfig.queryStation];
      const cycleMachineName = state.isLineDashboard && stationName
        ? getStationMachineName(state.machineName, stationName, state.machineData)
        : state.machineName;
      const purgedQuery = typeof cycleTimeConfig.purged === 'boolean'
        ? `%26%26purged==${cycleTimeConfig.purged}`
        : '';
      const query = `&query=machinename=="${cycleMachineName}"
        %26%26planid=="${state.inProgressData.planid}"${purgedQuery}
        &datefrom=${state.currentShift.starttimestamp}&sortquery=createdTimestamp==1`;
      const { data } = await getElementRecords(
        'cycletime',
        state.customerId,
        state.userId,
        { tags: [cycleTimeConfig.tag] },
        query,
      );
      if (!(data && data.results && data.results.length)) {
        throw new Error('cycletime');
      }
      commit('SET_CYCLETIME_DATA_ARRAY', data.results);
    },

    async GET_ENERGY_DATA({ commit, state }) {
      const stations = getProductionStations(state.config);
      const outputMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.output, state.machineData)
        : state.machineName;
      const { data } = await getReport('dbenergyreport', state.customerId, state.userId, {
        startdate: state.currentShift.starttimestamp,
        enddate: state.serverTime,
        machineval: `{${outputMachineName}}`,
      }, '&all=true');
      if (!data) {
        throw new Error('energy');
      }
      commit('SET_ENERGY_DATA', JSON.parse(data.reportData).reportData);
    },

    async GET_DOWNTIME_DATA({ commit, state }) {
      const stations = getProductionStations(state.config);
      const inputMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.input, state.machineData)
        : state.machineName;
      const startOfMonth = `${moment(state.currentShift.starttimestamp)
        .startOf('month')
        .format('DD-MM-YYYY')}:${state.shiftStart.starttime}`;
      const startdate = moment(startOfMonth, 'DD-MM-YYYY:HH:mm:ss').valueOf();
      const { data } = await getReport('downtimeparetograph', state.customerId, state.userId, {
        startdate,
        enddate: state.serverTime,
        machineval: `{${inputMachineName}}`,
      }, '&all=true');
      if (!data) {
        throw new Error('downtime');
      }
      commit('SET_DOWNTIME_DATA', JSON.parse(data.reportData).reportData);
    },

    async GET_SCRAP_DATA({ commit, state }) {
      const stations = getProductionStations(state.config);
      const scrapMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.scrap, state.machineData)
        : state.machineName;
      const startOfMonth = `${moment(state.currentShift.starttimestamp)
        .startOf('month')
        .format('DD-MM-YYYY')}:${state.shiftStart.starttime}`;
      const startdate = moment(startOfMonth, 'DD-MM-YYYY:HH:mm:ss').valueOf();
      const { data } = await getReport('rejectionparetoreport', state.customerId, state.userId, {
        startdate,
        enddate: state.serverTime,
        machineval: `{${scrapMachineName}}`,
      }, '&all=true');
      if (!data) {
        throw new Error('scrap');
      }
      commit('SET_SCRAP_DATA', JSON.parse(data.reportData).reportData);
    },

    async GET_PRODUCTIONSTATUS_DATA({ commit, dispatch, state }) {
      const stations = getProductionStations(state.config);
      const inputMachineName = getStationMachineName(
        state.machineName,
        stations.input,
        state.machineData,
      );
      const outputMachineName = getStationMachineName(
        state.machineName,
        stations.output,
        state.machineData,
      );
      const scrapMachineName = getStationMachineName(
        state.machineName,
        stations.scrap,
        state.machineData,
      );
      const { data } = await getElement(
        'dashboardreport',
        state.customerId,
        state.userId,
        '&sortquery=createdTimestamp==-1&pagenumber=1&pagesize=1',
      );
      if (!(data && data.results && data.results.length)) {
        throw new Error('dashboardreport');
      }
      const { reportData } = JSON.parse(data.results[0].reportdata);
      const notStarted = JSON.parse(data.results[0].notstartedplans).reportData;
      const productionData = state.isLineDashboard
        ? reportData.find((record) => (
          isSameMachine(record.machinename, inputMachineName)
          || isSameMachine(record.machinename, outputMachineName)
          || isSameMachine(record.machinename, scrapMachineName)
        ))
        : reportData.find((record) => isSameMachine(record.machinename, state.machineName));
      const nextPlan = notStarted.find((record) => (
        isSameMachine(record.machinename, state.machineName)
      ));
      if (!productionData) {
        throw new Error('productionstatus');
      }
      productionData.resinweight = `${state.machinedata.resin} MT`;
      productionData.scrap = `${state.machinedata.scrap} / ${state.machinedata.scrapPercent}%`;
      productionData.etaRead = productionData.eta
        ? moment(productionData.eta * 1000).format('Do MMM hh:mm A')
        : '-';
      commit('SET_SUMMARY_DATA', {
        ...state.machinedata,
        machinestatus: productionData.machinestatus,
      });
      commit('SET_PRODUCTIONSTATUS_DATA', productionData);
      commit('SET_NEXTPLAN_DATA', nextPlan);
      await dispatch('GET_EVENT_DATA');
    },

    async GET_EVENT_DATA({ commit, state }) {
      const stations = getProductionStations(state.config);
      const inputMachineName = state.isLineDashboard
        ? getStationMachineName(state.machineName, stations.input, state.machineData)
        : state.machineName;
      commit('SET_DAY_START', state.shiftStart.starttime);
      const { data } = await getReport(
        'dbdTimeline',
        state.customerId,
        state.userId,
        {
          startdate: state.allShift.starttimestamp,
          enddate: state.serverTime,
          machineval: `{${inputMachineName}}`,
        },
        '&all=true',
      );
      if (!data) {
        throw new Error('timeline');
      }
      const { reportData } = JSON.parse(data.reportData);
      const events = reportData.map((item) => ({
        start: item.start,
        end: item.end,
        reason: item.reason === '-' ? 'No Reason' : item.reason,
        duration: item.end - item.start,
      }));
      commit('SET_EVENT_DATA', events);
    },
  },
  getters: {
    title: ({ config, usingDummyData }) => {
      const title = getDashboard(config).title || null;
      return usingDummyData ? `${title} (Dummy)` : title;
    },
    polling: ({ config }) => getDashboard(config).pollinginMs || null,
    slideShow: ({ config }) => getDashboard(config).slideShowinMs || null,
    noOfScreens: ({ config }) => (getDashboard(config).layoutGrid || []).length || 1,
    layouts: ({ config }) => getDashboard(config).layoutGrid || [],
    toolbarPosition: ({ config }) => ((getDashboard(config).toolbar || {}).position) || null,
    toolbarItems: ({ config }) => ((getDashboard(config).toolbar || {}).widgets) || [],
  },
};
