import { reactiveSetArray, set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
import assemblyLineMachines from './dummy-data/assembly-line-machines.json';
import assemblyLineNextPlans from './dummy-data/assembly-line-next-plans.json';
import {
  resolveMoldChange,
  shouldFetchNextPlan,
} from './utils/mold-change';

const REPORTS = {
  hour: 'hourlyliveshopfloor',
  shift: 'shiftliveshopfloor',
};

const USE_DUMMY_DATA = process.env.VUE_APP_LIVE_SHOPFLOOR_USE_DUMMY_DATA === 'true';
const nextPlanCacheTtl = 60000;

const toFiniteNumberOrNull = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const computeMachineStats = (machine) => {
  const {
    runtime,
    workingTime,
    performance: p,
    quality: q,
    anetwt_sum: netWeight,
    producedqty,
    rejectedqty,
  } = machine;
  const availability = ((runtime / workingTime) * 100 >= 100 ? 100
    : (runtime / workingTime) * 100) || 0;
  const performance = p || 0;
  const quality = q || 0;
  const oee = (availability * performance * quality) / 10000 || 0;
  const runtimeperhour = runtime === 0 ? 1 : runtime / 3600000;
  const weightperhour = ((netWeight / runtimeperhour) / 1000) > 0
    ? ((netWeight / runtimeperhour) / 1000) : 0 || 0;
  const weightinkgs = ((netWeight) / 1000) > 0
    ? ((netWeight) / 1000) : 0 || 0;
  const acceptqty = producedqty - rejectedqty;
  const acceptedweightinkgs = (((netWeight / producedqty) * acceptqty) / 1000) > 0
    ? (((netWeight / producedqty) * acceptqty) / 1000) : 0 || 0;
  return {
    ...machine,
    availability,
    performance,
    quality,
    oee,
    weightperhour,
    weightinkgs,
    acceptedweightinkgs,
  };
};

const withMachineStatus = (machines, machineStatus, nextPlanCacheByMachine) => {
  if (!machineStatus || !machineStatus.length) {
    return machines.map((machine) => {
      const nextPlan = nextPlanCacheByMachine?.[machine.machinename]?.nextPlan || null;
      return {
        ...machine,
        moldchange: resolveMoldChange(machine, nextPlan),
      };
    });
  }
  const statusByMachine = new Map(machineStatus.map((status) => [status.machinename, status]));

  return machines.map((machine) => {
    const status = statusByMachine.get(machine.machinename);
    const nextPlan = nextPlanCacheByMachine?.[machine.machinename]?.nextPlan || null;
    if (!status) {
      return {
        ...machine,
        moldchange: resolveMoldChange(machine, nextPlan),
      };
    }
    return {
      ...machine,
      missedproductioncount: status.missedproductioncount,
      missedproductionstarttime: status.missedproductionstarttime,
      missedproductionlasttime: status.missedproductionlasttime,
      machinestatus: status.status === 'noPlan' ? 'NOPLAN' : machine.machinestatus,
      moldchange: resolveMoldChange(machine, nextPlan),
    };
  });
};

const getAssemblyLineName = (machine) => (
  machine.linename
);

const getRoleMachine = (machines, roleFlag) => (
  machines.find((machine) => (
    machine[roleFlag] === true
    && (roleFlag !== 'isproduction' || machine.production.length)
  ))
  || machines.find((machine) => machine[roleFlag] === true)
  || machines[0]
);

const hasAssemblyRoleMachines = (machines) => (
  machines.some((machine) => (
    machine.isdowntime === true
    || machine.isproduction === true
    || machine.isrejection === true
  ))
);

const withDefaultAssemblyFields = (machines) => (
  machines.map((machine) => {
    const hasAssemblyFields = machine.linename
      || machine.isdowntime !== undefined
      || machine.isproduction !== undefined
      || machine.isrejection !== undefined;
    if (hasAssemblyFields) {
      return machine;
    }
    return {
      ...machine,
      linename: machine.machinename,
      isdowntime: true,
      isproduction: true,
      isrejection: true,
    };
  })
);

const isDummyDataEnabled = () => (
  USE_DUMMY_DATA
  || (typeof window !== 'undefined'
    && window.location
    && window.location.hash.includes('useDummyData=true'))
);

const getReportMachines = async (dispatch, payload, selectedView) => {
  if (isDummyDataEnabled()) {
    return assemblyLineMachines;
  }
  const data = await dispatch(
    'report/executeReport',
    {
      reportName: REPORTS[selectedView],
      payload,
    },
    { root: true },
  );
  const { machines } = data ? JSON.parse(data) : {};
  if (machines && machines.length) {
    const reportMachines = withDefaultAssemblyFields(machines);
    if (hasAssemblyRoleMachines(reportMachines)) {
      return reportMachines;
    }
  }
  return [];
};

const getDummyNextPlanForMachine = (machineName) => (
  assemblyLineNextPlans.find((plan) => plan.machinename === machineName) || null
);

const getLineStatusMachine = (machines) => {
  const downtimeMachines = machines.filter((machine) => machine.isdowntime === true);
  const statusMachines = downtimeMachines.length ? downtimeMachines : machines;

  return statusMachines.find((machine) => machine.machinestatus === 'DOWN')
    || statusMachines.find((machine) => machine.machinestatus === 'NOPLAN')
    || statusMachines.find((machine) => machine.machinestatus === 'UP')
    || statusMachines[0];
};

const buildAssemblyLineCard = (lineName, machines) => {
  const statusMachine = getLineStatusMachine(machines);
  const downtimeMachines = machines.filter((machine) => machine.isdowntime === true);
  const productionMachine = getRoleMachine(machines, 'isproduction');
  const rejectionMachine = machines.find((machine) => machine.isrejection === true)
    || productionMachine;
  const { anetwt_sum: netWeight, producedqty } = productionMachine;
  const { rejectedqty } = rejectionMachine;
  const { availability } = statusMachine;
  const { performance } = productionMachine;
  const reportQuality = toFiniteNumberOrNull(productionMachine.quality)
    ?? toFiniteNumberOrNull(statusMachine.quality);
  const acceptqty = producedqty - rejectedqty;
  console.log('buildAssemblyLineCard', producedqty);
  const quality = reportQuality ?? (((acceptqty / producedqty) * 100) || 0);
  const oee = (availability * performance * quality) / 10000 || 0;
  const acceptedweightinkgs = (((netWeight / producedqty) * acceptqty) / 1000) > 0
    ? (((netWeight / producedqty) * acceptqty) / 1000) : 0 || 0;

  return {
    ...productionMachine,
    machinename: lineName,
    linename: lineName,
    assemblylinename: lineName,
    machinecell: statusMachine.machinecell || productionMachine.machinecell,
    machinestatus: statusMachine.machinestatus,
    downsince: statusMachine.downsince,
    downreason: statusMachine.downreason,
    missedproductioncount: statusMachine.missedproductioncount,
    missedproductionstarttime: statusMachine.missedproductionstarttime,
    missedproductionlasttime: statusMachine.missedproductionlasttime,
    updatedAt: statusMachine.updatedAt || productionMachine.updatedAt,
    availability,
    performance,
    quality,
    oee,
    rejectedqty,
    acceptedweightinkgs,
    isAssemblyLineCard: true,
    assemblyLineMachines: machines.map((machine) => machine.machinename),
    downtimeMachineNames: downtimeMachines.map((machine) => machine.machinename),
    statusMachineName: statusMachine.machinename,
    productionMachineName: productionMachine.machinename,
    rejectionMachineName: rejectionMachine.machinename,
  };
};

const groupMachinesByAssemblyLine = (machines) => {
  const machinesByLine = machines.reduce((result, machine) => {
    const lineName = getAssemblyLineName(machine);
    if (!result.has(lineName)) {
      result.set(lineName, []);
    }
    result.get(lineName).push(machine);
    return result;
  }, new Map());

  return sortArray(
    Array.from(machinesByLine.entries()).map(([lineName, lineMachines]) => (
      buildAssemblyLineCard(lineName, lineMachines)
    )),
    'machinename',
  );
};

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    currentShift: null,
    selectedCell: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedView: null,
    selectedDisplay: null,
    selectedTheme: null,
    selectedFields: [],
    allFields: null,
    machineStatus: null,
    nextPlanCacheByMachine: {},
    nextPlanLoadingByMachine: {},
    machines: [],
    cells: [],
    devices: [],
    shifts: [],
    themes: [
      'light',
      'dark',
    ],
    views: [
      'shift',
      'hour',
    ],
    rows: 0,
    cols: 0,
  },
  mutations: {
    setLoading: set('loading'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setSelectedView: set('selectedView'),
    setSelectedCell: set('selectedCell'),
    setSelectedDisplay: set('selectedDisplay'),
    setSelectedTheme: set('selectedTheme'),
    setAllFields: set('allFields'),
    setSelectedFields: set('selectedFields'),
    setDashboardType: set('dashboardType'),
    setMachines: set('machines'),
    setMachineCell: set('cells'),
    setShifts: set('shifts'),
    setMachine: reactiveSetArray('machines'),
    setRows: set('rows'),
    setCols: set('cols'),
    setDevices: set('devices'),
    setMachineStatus: set('machineStatus'),
    setNextPlanCache(state, { machineName, nextPlan, fetchedAt }) {
      state.nextPlanCacheByMachine = {
        ...state.nextPlanCacheByMachine,
        [machineName]: {
          nextPlan,
          fetchedAt,
        },
      };
    },
    setNextPlanLoading(state, { machineName, loading }) {
      state.nextPlanLoadingByMachine = {
        ...state.nextPlanLoadingByMachine,
        [machineName]: loading,
      };
    },
  },
  actions: {
    getShifts: async ({ commit, dispatch }) => {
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

    getServerTime: async ({ commit }) => {
      const { data } = await HourService.getCurrentTime();
      if (data && data.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },

    getBusinessTime: async ({ commit, dispatch }) => {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },

    getAvailableTime: async ({ state, getters }) => {
      const { selectedView, currentTime } = state;
      const now = currentTime;
      if (selectedView === 'shift') {
        const { shiftStartTime } = getters;
        const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
        if (data) {
          return now - shiftStartTime - data.results;
        }
        return now - shiftStartTime;
      }
      const { hourStartTime } = getters;
      const { data } = await HourService.getNonWorkingTime(hourStartTime, now);
      if (data) {
        return now - hourStartTime - data.results;
      }
      return now - hourStartTime;
    },
    getMachineStatus: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machinestatus',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachineStatus', records);
        return records;
      }
      return false;
    },
    getNextPlanForMachine: async ({
      state, commit, dispatch,
    }, machineName) => {
      if (!machineName) {
        return null;
      }

      if (isDummyDataEnabled()) {
        const nextPlan = getDummyNextPlanForMachine(machineName);
        commit('setNextPlanCache', {
          machineName,
          nextPlan,
          fetchedAt: Date.now(),
        });
        return nextPlan;
      }

      const cacheEntry = state.nextPlanCacheByMachine[machineName];
      if (
        cacheEntry
        && cacheEntry.fetchedAt
        && (Date.now() - cacheEntry.fetchedAt) < nextPlanCacheTtl
      ) {
        return cacheEntry.nextPlan || null;
      }

      if (state.nextPlanLoadingByMachine[machineName]) {
        return cacheEntry ? cacheEntry.nextPlan || null : null;
      }

      commit('setNextPlanLoading', { machineName, loading: true });
      try {
        const records = await dispatch(
          'element/getRecords',
          {
            elementName: 'planning',
            query: `?query=machinename=="${machineName}"%26%26status=="notStarted"`
              + '&sortquery=sortorder==1&pagenumber=1&pagesize=1',
          },
          { root: true },
        );
        const nextPlan = records && records.length ? records[0] : null;
        commit('setNextPlanCache', {
          machineName,
          nextPlan,
          fetchedAt: Date.now(),
        });
        return nextPlan;
      } catch {
        commit('setNextPlanCache', {
          machineName,
          nextPlan: null,
          fetchedAt: Date.now(),
        });
        return null;
      } finally {
        commit('setNextPlanLoading', { machineName, loading: false });
      }
    },
    warmUpNextPlanCache: async ({ dispatch }, machines = []) => {
      const candidates = machines.filter((machine) => shouldFetchNextPlan(machine));
      if (!candidates.length) {
        return [];
      }
      return Promise.all(
        candidates.map((machine) => dispatch('getNextPlanForMachine', machine.machinename)),
      );
    },
    getDevices: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'devices',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setDevices', records);
        return true;
      }
      return false;
    },

    getMachines: async ({
      state, commit, dispatch, rootState,
    }) => {
      const {
        selectedView,
        currentDate,
        currentShift,
        currentHour,
        currentTime,
        selectedCell,
      } = state;
      const { activeSite } = rootState.user;
      let machinecell = selectedCell;
      if (Array.isArray(selectedCell)) {
        [machinecell] = selectedCell;
        if (selectedCell.length !== 1) {
          machinecell = null;
        }
      }
      let payload = {};
      if (selectedView === 'shift') {
        payload = {
          siteid: activeSite,
          dateVal: currentDate,
          shiftVal: currentShift,
          machinecell,
        };
      } else if (selectedView === 'hour') {
        payload = {
          siteid: activeSite,
          dateVal: currentDate,
          hourVal: currentHour,
        };
      }
      const reportMachines = await getReportMachines(dispatch, payload, selectedView);
      if (reportMachines.length) {
        const workingTime = await dispatch('getAvailableTime');
        const mappedMachines = reportMachines.map((m) => {
          const machinePayload = {
            planid: '',
            updatedAt: m.updatedAt || currentTime,
          };
          if (m.production.length) {
            // eslint-disable-next-line camelcase
            const {
              planid,
              operatorname,
              // eslint-disable-next-line camelcase
              anetwt_sum,
              produced,
              rejected,
            } = m.production[0];
            const plannedquantity = m.plannedquantity
              || m.production[0].plannedquantity
              || null;
            machinePayload.planid = planid;
            machinePayload.operatorname = operatorname;
            // eslint-disable-next-line camelcase
            machinePayload.anetwt_sum = anetwt_sum;
            machinePayload.plannedquantity = plannedquantity;
            machinePayload.producedqty = produced;
            machinePayload.actualquantity = produced;
            machinePayload.qty = produced;
            machinePayload.rejectedqty = rejected !== undefined || null ? rejected : 0;
          }
          const machineStats = computeMachineStats({ ...m, ...machinePayload, workingTime });
          return machineStats;
        });
        commit('setMachines', sortArray(mappedMachines, 'machinename'));
        const cells = [];
        mappedMachines.forEach((ele) => {
          const isThere = cells.includes(ele.machinecell);
          if (!isThere) {
            cells.push(ele.machinecell);
          }
        });
        commit('setMachineCell', cells);
        const allMachines = sortArray(mappedMachines, 'machinename');
        await dispatch('warmUpNextPlanCache', allMachines);
        if (allMachines && allMachines.length > 0) {
          const customFields = [];
          const findAvailability = allMachines.findIndex((obj) => Object.keys(obj).includes('availability'));
          if (findAvailability >= 0) {
            customFields.push({
              label: 'Availability',
              value: 'availability',
            });
          }
          const findPerformance = allMachines.findIndex((obj) => Object.keys(obj).includes('performance'));
          if (findPerformance >= 0) {
            customFields.push({
              label: 'Performance',
              value: 'performance',
            });
          }
          const findQuality = allMachines.findIndex((obj) => Object.keys(obj).includes('quality'));
          if (findQuality >= 0) {
            customFields.push({
              label: 'Quality',
              value: 'quality',
            });
          }
          const findWeightPerHour = allMachines.findIndex((obj) => Object.keys(obj).includes('weightperhour'));
          if (findWeightPerHour >= 0) {
            customFields.push({
              label: 'Weight KG/Hr',
              value: 'weightperhour',
            });
          }
          const findWeightInKgs = allMachines.findIndex((obj) => Object.keys(obj).includes('weightinkgs'));
          if (findWeightInKgs >= 0) {
            customFields.push({
              label: 'Weight (in Kgs)',
              value: 'weightinkgs',
            });
          }
          const findWeightInAcceptedKgs = allMachines.findIndex((obj) => Object.keys(obj).includes('acceptedweightinkgs'));
          if (findWeightInAcceptedKgs >= 0) {
            customFields.push({
              label: 'Accepted Weight (in Kgs)',
              value: 'acceptedweightinkgs',
            });
          }
          const findPlannedQuantity = allMachines.findIndex((obj) => Object.keys(obj).includes('plannedquantity'));
          if (findPlannedQuantity >= 0) {
            customFields.push({
              label: 'Plan Quantity',
              value: 'plannedquantity',
            });
          }
          const findOperatorName = allMachines.findIndex((obj) => Object.keys(obj).includes('operatorname'));
          if (findOperatorName >= 0) {
            customFields.push({
              label: 'Operatorname',
              value: 'operatorname',
            });
          }
          commit('setAllFields', customFields);
        }
      } else {
        commit('setMachines', []);
      }
    },
  },
  getters: {
    machinesWithStatus: ({ machines, machineStatus, nextPlanCacheByMachine }) => (
      withMachineStatus(machines, machineStatus, nextPlanCacheByMachine)
    ),

    assemblyLineCards: (_, { machinesWithStatus }) => (
      groupMachinesByAssemblyLine(machinesWithStatus)
    ),

    filteredMachines: (_, { assemblyLineCards }, __, rootGetters) => (
      rootGetters['webApp/filteredRecords'](assemblyLineCards)
    ),

    totalMachines: (_, { assemblyLineCards }) => assemblyLineCards.length,

    operatingMachines: (_, { assemblyLineCards }) => assemblyLineCards
      .filter((m) => m.machinestatus === 'UP').length,

    stoppedMachines: (_, { assemblyLineCards }) => assemblyLineCards
      .filter((m) => m.machinestatus === 'DOWN').length,

    idleMachines: (_, { assemblyLineCards }) => assemblyLineCards
      .filter((m) => m.machinestatus === 'NOPLAN').length,

    shiftStartTime: ({ shifts, currentShift, currentDate }) => {
      const shift = shifts.find((s) => s.shift === currentShift);
      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    hourStartTime: ({ displayHour, currentDate }) => {
      const [start] = displayHour.split('-');
      const [hr, min] = start.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    screens: (
      { rows, cols },
      { filteredMachines },
    ) => {
      let screens = null;
      if (filteredMachines && filteredMachines.length) {
        const cardsPerScreen = rows * cols;
        if (cardsPerScreen) {
          const nonce = Math.ceil(filteredMachines.length / cardsPerScreen);
          const screenArray = [];
          for (let i = 0; i < nonce; i += 1) {
            screenArray.push(i);
          }
          screens = screenArray
            .reduce((result, current) => {
              // eslint-disable-next-line
              result[current] = {
                title: 'Shift-wise shopfloor dashboard',
                rows,
                cols,
                machines: filteredMachines.filter((_, index) => (
                  index >= cardsPerScreen * current
                  && index < (cardsPerScreen * (current + 1))
                )),
              };
              return result;
            }, {});
        }
        /* const [group] = rootGetters['webApp/group'];
        machines = rootGetters['webApp/filteredRecords'](machines);
        machines = rootGetters['webApp/sortedRecords'](machines);
        machines = sortArray(machines, group);
        machines = rootGetters['webApp/groupedRecords'](machines); */
      }
      if (!screens || !Object.keys(screens).length) {
        screens = null;
      }
      return screens;
    },
  },
});
