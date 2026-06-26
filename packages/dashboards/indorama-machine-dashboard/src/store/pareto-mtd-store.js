import moment from 'moment';
import { getActiveSiteId } from '../utils/machine.util';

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
    async GET_DOWNTIME_DATA({
      commit,
      dispatch,
      rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const dashboardState = rootState.indoramaMachineDashboard || {};
      const currentDate = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const reportRange = getMtdReportRange(currentDate);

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
    },

    async GET_SCRAP_DATA({
      commit,
      dispatch,
      rootState,
    }) {
      const activeSite = getActiveSiteId(rootState);
      const dashboardState = rootState.indoramaMachineDashboard || {};
      const currentDate = Number(dashboardState.currentDate || moment().format('YYYYMMDD'));
      const reportRange = getMtdReportRange(currentDate);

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

      commit('SET_SCRAP_DATA', getReportData(reportData));
    },
  },
};
