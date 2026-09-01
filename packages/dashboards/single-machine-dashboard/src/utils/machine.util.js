import { getFirstPositiveNumber } from './number.util';

export const getMachineLineName = (machine = {}) => (
  machine.linename || machine.machinename
);

export const getSelectedLineMachines = (machines = [], state = {}) => {
  if (!machines.length) {
    return [];
  }

  if (!state.isLineDashboard) {
    return [
      machines.find((machine) => machine.machinename === state.machineName) || machines[0],
    ];
  }

  const selectedLine = state.machineName;
  const lineMachines = machines.filter((machine) => (
    machine.linename === selectedLine
  ));
  // console.log('selected machines Arrray');
  // console.table((lineMachines.length ? lineMachines : [machines[0]]).map((machine) => ({
  //   machinename: machine.machinename,
  //   linename: machine.linename,
  //   sequence: machine.sequence,
  //   isproduction: machine.isproduction,
  //   isdowntime: machine.isdowntime,
  //   isrejection: machine.isrejection,
  //   machinestatus: machine.machinestatus,
  //   productionCount: machine.production?.length || 0,
  // })));
  return lineMachines.length ? lineMachines : [machines[0]];
};

export const getSelectedDashboardMachines = (machines = [], state = {}) => {
  const lineMachines = getSelectedLineMachines(machines, state);
  const firstMachine = lineMachines[0];
  const productionMachine = lineMachines.find((machine) => machine.isproduction === true)
   || firstMachine;
  return {
    statusMachine: lineMachines.find((machine) => machine.isdowntime === true) || firstMachine,
    productionMachine,
    rejectionMachine: lineMachines.find((machine) => machine.isrejection === true)
      || productionMachine,
  };
};

export const getStationMachineName = (lineName, stationName, machineData) => {
  const fallbackMachineName = `${lineName}-${stationName}`;
  const stationMachine = (machineData || []).find((machine) => (
    machine.machinename
    && machine.machinename.toLowerCase() === fallbackMachineName.toLowerCase()
  ));

  return stationMachine ? stationMachine.machinename : fallbackMachineName;
};

export const getShopfloorProduction = (machine) => (
  machine && machine.production && machine.production.length ? machine.production[0] : {}
);

export const getActiveSiteId = (rootState = {}) => {
  const userState = rootState.user || {};
  return userState.activeSite || userState.me?.activeSiteId || null;
};

export const getObjectOrEmpty = (value) => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);

export const normalizeMachineName = (machineName) => `${machineName || ''}`.trim();

export const isSameMachineName = (left, right, isLineDashboard) => (
  normalizeMachineName(left, isLineDashboard).toLowerCase()
  === normalizeMachineName(right, isLineDashboard).toLowerCase()
);

export const findMachineIndex = (machines, machinename, isLineDashboard) => {
  const exactIndex = (machines || []).findIndex((machine) => (
    machine.machinename === machinename
  ));

  if (exactIndex > -1) {
    return exactIndex;
  }

  return (machines || []).findIndex((machine) => (
    isSameMachineName(machine.machinename, machinename, isLineDashboard)
  ));
};

export const getCurrentMachine = (state, eventMachineName) => {
  const index = findMachineIndex(
    state.machines,
    eventMachineName || state.machineName,
    state.isLineDashboard,
  );

  return {
    ...(index > -1 ? state.machines[index] : {}),
    ...getObjectOrEmpty(state.machinedata),
  };
};

export const getCurrentProduction = (currentMachine, state) => ({
  ...getShopfloorProduction(currentMachine),
  ...getObjectOrEmpty(state.productionstatus),
  stdcycletime: getFirstPositiveNumber(
    state.inProgressData?.stdcycletime,
    0,
  ),
});

export const updateMachineInList = (commit, state, machinePayload, eventMachineName) => {
  const index = findMachineIndex(
    state.machines,
    eventMachineName || machinePayload.machinename,
    state.isLineDashboard,
  );

  if (index > -1) {
    commit('SET_MACHINE_IN_LIST', {
      index,
      payload: {
        ...state.machines[index],
        ...machinePayload,
      },
    });
  }
};

export const applyNoPlanStatus = (machine, machineStatus = []) => {
  const status = (machineStatus || []).find((item) => (
    item.machinename === machine.machinename
  ));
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
};
