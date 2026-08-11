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

  const selectedName = `${state.machineName || ''}`.trim().toLowerCase();
  const selectedMachine = machines.find((machine) => (
    `${machine.linename || ''}`.trim().toLowerCase() === selectedName
    || `${machine.machinename || ''}`.trim().toLowerCase() === selectedName
  ));
  const selectedLine = `${getMachineLineName(selectedMachine) || selectedName}`.toLowerCase();
  const lineMachines = machines.filter((machine) => (
    getMachineLineName(machine).toLowerCase() === selectedLine
  ));

  return lineMachines.length ? lineMachines : [machines[0]];
};

export const getSelectedDashboardMachines = (machines = [], state = {}) => {
  const lineMachines = getSelectedLineMachines(machines, state);
  const firstMachine = lineMachines[0];
  const productionMachine = lineMachines.find((machine) => (
    machine.isproduction === true
    && Array.isArray(machine.production)
    && machine.production.length > 0
  )) || lineMachines.find((machine) => machine.isproduction === true) || firstMachine;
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

export const normalizeAsmValue = (value) => `${value ?? ''}`
  .trim()
  .toLowerCase()
  .replace(/[\s_-]/g, '');

export const isSameMachineName = (left, right, isLineDashboard) => (
  normalizeMachineName(left, isLineDashboard).toLowerCase()
  === normalizeMachineName(right, isLineDashboard).toLowerCase()
);

export const isSameShift = (eventData, state) => {
  const currentShift = normalizeAsmValue(state.currentShift);
  const eventShift = normalizeAsmValue(eventData.shift);
  const eventShiftName = normalizeAsmValue(eventData.shiftName);

  if (!eventShift && !eventShiftName) {
    return true;
  }

  return !!currentShift && (currentShift === eventShift || currentShift === eventShiftName);
};

export const isSameDate = (eventData, state) => {
  if (eventData.type === 'plan') {
    return true;
  }

  const currentDate = normalizeAsmValue(state.currentDate);
  const eventDate = normalizeAsmValue(eventData.date);

  if (!eventDate) {
    return true;
  }

  return !!currentDate && !!eventDate && Number(currentDate) === Number(eventDate);
};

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

export const isEventForSelectedMachine = (data, state) => {
  if (!data || !data.machinename) {
    return false;
  }

  if (!state.isLineDashboard) {
    return isSameMachineName(data.machinename, state.machineName);
  }

  return isSameMachineName(data.machinename, state.machineName)
    || isSameMachineName(data.linename, state.machineName);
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
