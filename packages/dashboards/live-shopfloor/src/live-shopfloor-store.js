import { reactiveSetArray, set } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

const REPORTS = {
  hour: 'hourlyliveshopfloor',
  shift: 'shiftliveshopfloor',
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

const withMachineStatus = (machines, machineStatus) => {
  if (!machineStatus || !machineStatus.length) {
    return machines;
  }
  const statusByMachine = new Map(machineStatus.map((status) => [status.machinename, status]));

  return machines.map((machine) => {
    const status = statusByMachine.get(machine.machinename);
    if (!status) {
      return machine;
    }
    return {
      ...machine,
      missedproductioncount: status.missedproductioncount,
      missedproductionstarttime: status.missedproductionstarttime,
      missedproductionlasttime: status.missedproductionlasttime,
      machinestatus: status.status === 'noPlan' ? 'NOPLAN' : machine.machinestatus,
    };
  });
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
      let payload = {};
      if (selectedView === 'shift') {
        payload = {
          siteid: activeSite,
          dateVal: currentDate,
          shiftVal: currentShift,
          machinecell: selectedCell,
        };
      } else if (selectedView === 'hour') {
        payload = {
          siteid: activeSite,
          dateVal: currentDate,
          hourVal: currentHour,
        };
      }
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: REPORTS[selectedView],
          payload,
        },
        { root: true },
      );
      if (data) {
        const { machines } = JSON.parse(data);
        const workingTime = await dispatch('getAvailableTime');
        const mappedMachines = machines.map((m) => {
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
            const { plannedquantity } = m.production[0];
            machinePayload.planid = planid;
            machinePayload.operatorname = operatorname;
            // eslint-disable-next-line camelcase
            machinePayload.anetwt_sum = anetwt_sum;
            machinePayload.plannedquantity = plannedquantity;
            machinePayload.producedqty = produced;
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
    machinesWithStatus: ({ machines, machineStatus }) => withMachineStatus(machines, machineStatus),

    filteredMachines: (_, { machinesWithStatus }, __, rootGetters) => (
      rootGetters['webApp/filteredRecords'](machinesWithStatus)
    ),

    totalMachines: (_, { machinesWithStatus }) => machinesWithStatus.length,

    operatingMachines: (_, { machinesWithStatus }) => machinesWithStatus
      .filter((m) => m.machinestatus === 'UP').length,

    stoppedMachines: (_, { machinesWithStatus }) => machinesWithStatus
      .filter((m) => m.machinestatus === 'DOWN').length,

    idleMachines: (_, { machinesWithStatus }) => machinesWithStatus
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
