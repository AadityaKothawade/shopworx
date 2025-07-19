import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentShift: null,
    currentDate: null,
    downtimeByMachine: null,
    cycleTime: null,
    selectedTheme: null,
    currentTime: null,
    shifts: [],
    machines: [],
  },
  mutations: {
    setLoading: set('loading'),
    setCurrentShift: set('currentShift'),
    setCurrentDate: set('currentDate'),
    setDowntimeList: set('downtimeList'),
    setDowntimeByMachine: set('downtimeByMachine'),
    setCycleTimeAnalysis: set('cycleTime'),
    setSelectedTheme: set('selectedTheme'),
    setCurrentTime: set('currentTime'),
    setShifts: set('shifts'),
    setMachines: set('machines'),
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

    getBusinessTime: async ({ commit, dispatch }) => {
      const data = await dispatch(
        'calendar/getBusinessTime',
        null,
        { root: true },
      );
      if (data) {
        commit('setCurrentShift', data.shiftName);
        commit('setCurrentDate', +data.date);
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

    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records) {
        commit('setMachines', records);
        return true;
      }
      return false;
    },

    getDashboardData: async ({ commit, dispatch }, cell = null) => {
      commit('setLoading', true);
      await Promise.all([
        dispatch('getDowntimeByMachine', cell),
        dispatch('getGetCycleTime', cell),
      ]);
      commit('setLoading', false);
    },

    getDowntimeByMachine: async ({
      commit,
      dispatch,
      state,
      rootState,
    }, cell = null) => {
      const { activeSite } = rootState.user;
      const { currentDate, currentShift, machines } = state;
      const machineNames = cell
        ? machines
          .filter((m) => m.machinecell === cell)
          .map((m) => m.machinename)
        : machines.map((m) => m.machinename);
      const machineval = `{${machineNames.join(',')}}`;
      console.log(machineval);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftdowntimebymachine',
          payload: {
            siteid: activeSite,
            dateVal: currentDate,
            shiftVal: currentShift,
            machineval,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setDowntimeByMachine', chartOptions);
      } else {
        commit('setDowntimeByMachine', null);
      }
    },
    getGetCycleTime: async (
      {
        commit, dispatch, state, rootState,
      },
      cell = null,
    ) => {
      const { activeSite } = rootState.user;
      const { currentDate, currentShift } = state;
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload: {
            siteid: activeSite,
            dateVal: currentDate,
            shiftVal: currentShift,
          },
        },
        { root: true },
      );

      if (data) {
        const rowData = JSON.parse(data);
        const filteredMachines = cell ? rowData.machines
          .filter((m) => m.machinecell === cell) : rowData.machines;
        const sortedMachines = filteredMachines
          .map((m) => ({
            name: m.machinename,
            runtime: +(m.runtime / 60000).toFixed(2),
          }))
          .filter((m) => m.runtime > 0)
          .sort((a, b) => b.runtime - a.runtime);

        const categories = sortedMachines.map((m) => m.name);
        const runtimeInMinutes = sortedMachines.map((m) => m.runtime);

        const chartOptions = {
          title: {
            text: 'Cycletime By Machine',
            style: { color: '#333333' },
          },
          chart: { type: 'column' },
          tooltip: { shared: true },
          yAxis: [
            {
              title: { text: 'Cycletime  (in mins)' },
              gridLineWidth: 0,
            },
            {
              title: { text: 'Contribution %' },
              gridLineWidth: 0,
              minPadding: 0,
              maxPadding: 0,
              max: 100,
              min: 0,
              opposite: true,
              labels: { format: '{value}%' },
            },
          ],
          xAxis: {
            categories,
            crosshair: true,
            labels: { style: { color: '#666666' } },
            gridLineWidth: 0,
          },
          series: [
            {
              type: 'pareto',
              showInLegend: false,
              name: 'Pareto',
              color: '#063d90',
              yAxis: 1,
              zIndex: 10,
              baseSeries: 1,
              dataLabels: {
                enabled: true,
                format: '{y:.2f} %',
                verticalAlign: 'bottom',
                inside: true,
                style: {
                  fontSize: '1.2em',
                  color: '#666666',
                  fontFamily: 'Poppins, sans-serif',
                },
              },
              tooltip: { valueDecimals: 2, valueSuffix: '%' },
            },
            {
              name: 'Cycletime  (in mins)',
              type: 'column',
              color: '#7cb5ec',
              showInLegend: false,
              zIndex: 2,
              dataLabels: {
                enabled: true,
                format: '{y:.2f}',
                verticalAlign: 'bottom',
                inside: true,
                style: {
                  fontSize: '1.2em',
                  fontWeight: 'bold',
                  color: '#666666',
                  fontFamily: 'Poppins, sans-serif',
                },
              },
              data: runtimeInMinutes,
            },
          ],
        };

        commit('setCycleTimeAnalysis', chartOptions);
      } else {
        commit('setCycleTimeAnalysis', null);
      }
    },
  },
});
