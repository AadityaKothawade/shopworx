import moment from 'moment';
import {
  getDummyDowntimeParetoRecords,
  getDummyScrapRecords,
  isDummyDataEnabled,
} from '../service/dummy-data.service';
import {
  getActiveSiteId,
  getSelectedDashboardMachines,
} from '../utils/machine.util';

const getYYYYMMDD = (date) => Number(moment(date).format('YYYYMMDD'));

const getYesterdayYYYYMMDD = (currentDate) => {
  if (!currentDate) {
    return null;
  }

  return getYYYYMMDD(moment(currentDate.toString(), 'YYYYMMDD').subtract(1, 'day'));
};

const getReportData = (reportData) => {
  if (!reportData) {
    return null;
  }

  return JSON.parse(reportData).reportData;
};

const getMtdReportRange = (currentDate) => ({
  start: getYYYYMMDD(moment(currentDate.toString(), 'YYYYMMDD').startOf('month')),
  end: getYesterdayYYYYMMDD(currentDate),
});

const filterRecordsByMachine = (records = [], machineName) => {
  const recordList = records || [];

  if (!machineName || !recordList.some((record) => record?.machinename)) {
    return recordList;
  }

  const filteredRecords = recordList.filter((record) => (
    `${record?.machinename || ''}`.trim() === `${machineName || ''}`.trim()
  ));

  return filteredRecords.length ? filteredRecords : recordList;
};

export default {
  namespaced: true,

  state: {
    downtimeparetodata: [],
    scrapparetodata: [],
  },

  mutations: {
    SET_DOWNTIME_DATA(state, payload) {
      state.downtimeparetodata = payload;
    },
    SET_SCRAP_DATA(state, payload) {
      state.scrapparetodata = payload;
    },
  },

  actions: {
    async GET_DOWNTIME_PARETO_DATA({
      commit,
      dispatch,
      rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const dashboardState = rootState.singleMachineDashboard || {};
      const currentDate = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const reportRange = getMtdReportRange(currentDate);

      if (isDummyDataEnabled(dashboardState.config)) {
        commit('SET_DOWNTIME_DATA', getDummyDowntimeParetoRecords());
        return true;
      }

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftwisemachinedowntime',
          payload: {
            ...reportRange,
            siteid: activeSite,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('downtime');
      }

      commit('SET_DOWNTIME_DATA', getReportData(reportData));
      return true;
    },

    async GET_SCRAP_PARETO_DATA({
      commit,
      dispatch,
      rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const dashboardState = rootState.singleMachineDashboard || {};
      const currentDate = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const reportRange = getMtdReportRange(currentDate);
      const { rejectionMachine } = getSelectedDashboardMachines(
        dashboardState.machines,
        dashboardState,
      );
      const machineName = rejectionMachine?.machinename || dashboardState.machineName;

      if (isDummyDataEnabled(dashboardState.config)) {
        commit('SET_SCRAP_DATA', filterRecordsByMachine(
          getDummyScrapRecords(currentDate),
          machineName,
        ));
        return true;
      }

      const reportData = await dispatch(
        'report/executeReport',
        {
          reportName: 'dailyrejectionbyreason',
          payload: {
            ...reportRange,
            siteid: activeSite,
          },
        },
        { root: true },
      );

      if (!reportData) {
        throw new Error('scrap');
      }

      commit('SET_SCRAP_DATA', filterRecordsByMachine(getReportData(reportData), machineName));
      return true;
    },
  },
};
