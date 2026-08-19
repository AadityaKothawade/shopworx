export const getMachineMasterRecords = (dispatch) => (
  dispatch(
    'element/getRecords',
    {
      elementName: 'machine',
      query: '?sortquery=sequence==1',
    },
    { root: true },
  )
);

export const getMachineStatusRecords = (dispatch) => (
  dispatch(
    'element/getRecords',
    {
      elementName: 'machinestatus',
    },
    { root: true },
  )
);

const parseData = (reportData) => {
  try {
    return JSON.parse(reportData);
  } catch (error) {
    throw new Error('shiftliveshopfloor');
  }
};

export const getShiftLiveShopfloorMachines = async (dispatch, payload) => {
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

  const { machines = [] } = parseData(reportData);

  if (!machines.length) {
    throw new Error('machines');
  }

  return machines;
};

export const getEnergyRecords = async (dispatch, payload) => {
  const reportData = await dispatch(
    'report/executeReport',
    {
      reportName: 'dbenergyreport',
      payload,
    },
    { root: true },
  );

  if (!reportData) {
    throw new Error('dbenergyreport');
  }

  const { reportData: energyData = [] } = parseData(reportData);

  if (!energyData.length) {
    throw new Error('energyData');
  }

  return energyData;
};
