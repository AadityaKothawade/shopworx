import { getFirstPositiveNumber } from './number.util';

const LINE_STATION_SUFFIX_REGEX = /[-_](in|mid|out|final)$/i;

export const stripLineStationSuffix = (name) => (
  name || ''
).replace(LINE_STATION_SUFFIX_REGEX, '');

export const getStationMachineName = (lineName, stationName, machineData) => {
  const fallbackMachineName = `${stripLineStationSuffix(lineName)}-${stationName}`;
  const stationMachine = (machineData || []).find((machine) => (
    machine.machinename
    && machine.machinename.toLowerCase() === fallbackMachineName.toLowerCase()
  ));

  return stationMachine ? stationMachine.machinename : fallbackMachineName;
};

export const getShopfloorProduction = (machine) => (
  machine && machine.production && machine.production.length ? machine.production[0] : {}
);

export const attachPartMatrixToMachine = (machine, partMatrix = null) => {
  if (!partMatrix) {
    return machine;
  }

  const production = Array.isArray(machine.production) ? machine.production : [];

  return {
    ...machine,
    partMatrix,
    production: production.length
      ? [
        {
          ...production[0],
          partMatrix,
        },
        ...production.slice(1),
      ]
      : production,
  };
};

export const getActiveSiteId = (rootState = {}) => {
  const userState = rootState.user || {};
  const authUser = rootState.auth?.user || {};

  if (!userState && !authUser) {
    return null;
  }

  if (userState.activeSite) {
    return userState.activeSite;
  }

  if (userState.activeSiteId) {
    return userState.activeSiteId;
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

  if (authUser.site_id) {
    return authUser.site_id;
  }

  try {
    const swxUser = JSON.parse(localStorage.getItem('user') || '{}');
    return swxUser?.site_id || swxUser?.site?.id || swxUser?.customer?.site_id || null;
  } catch (error) {
    return null;
  }
};

export const getObjectOrEmpty = (value) => (
  value && typeof value === 'object' && !Array.isArray(value) ? value : {}
);

export const normalizeMachineName = (machineName, isLineDashboard = false) => {
  const value = `${machineName || ''}`.trim();

  return isLineDashboard ? stripLineStationSuffix(value) : value;
};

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

export const isEventForSelectedMachine = (data, state) => (
  data && data.machinename && isSameMachineName(
    data.machinename,
    state.machineName,
    state.isLineDashboard,
  )
);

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
