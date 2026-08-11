import {
  getDummyMachineMasterRecords,
  getDummyMachineStatusRecords,
  getDummyShiftLiveShopfloorMachines,
  isDummyDataEnabled,
} from './dummy-data.service';

export const getMachineMasterRecords = (dispatch, config) => {
  if (isDummyDataEnabled(config)) {
    return getDummyMachineMasterRecords();
  }

  return dispatch(
    'element/getRecords',
    {
      elementName: 'machine',
      query: '?sortquery=sequence==1',
    },
    { root: true },
  );
};

export const getMachineStatusRecords = (dispatch, config) => {
  if (isDummyDataEnabled(config)) {
    return getDummyMachineStatusRecords();
  }

  return dispatch(
    'element/getRecords',
    {
      elementName: 'machinestatus',
    },
    { root: true },
  );
};

const parseShiftLiveShopfloorReport = (reportData) => {
  try {
    return JSON.parse(reportData);
  } catch (error) {
    throw new Error('shiftliveshopfloor');
  }
};

export const getShiftLiveShopfloorMachines = async (dispatch, payload, config) => {
  if (isDummyDataEnabled(config)) {
    return getDummyShiftLiveShopfloorMachines();
  }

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

  const { machines = [] } = parseShiftLiveShopfloorReport(reportData);

  if (!machines.length) {
    throw new Error('machines');
  }

  return machines;
};
