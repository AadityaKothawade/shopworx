/* eslint-disable guard-for-in, no-restricted-syntax, no-underscore-dangle, no-else-return */
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';

const REPORTS = {
  hour: 'hourlyliveshopfloor',
  shift: 'shiftliveshopfloor',
};

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    currentShift: null,
    currentDate: null,
    availableTime: 8,
    displayHour: null,
    selectedTheme: null,
    dashboardData: null,
    stations: [],
    error: '',
    title: 'Paint Shop JPH Graphs',
    themes: ['light', 'dark'],
    shifts: [],
    shiftHours: [],
    notifications: [],
    allAlarms: [],
    lines: [],
    machines: [],
    selectedMachines: [],
    line: '',
    machineRecords: [],
    targetsValues: [],
    machineValues: [],
    actualValues: [],
    targetsValuessplit: [],
    machineValuessplit: [],
    actualValuessplit: [],
    maxValue: 0,
    minValue: 0,
    lastValue: 0,
    maxMachine: [],
    minMachine: [],
    lastMachineName: '',
    currentHour: null,
    selectedView: null,
    lastTargetValue: 0,
    maxTargetValue: 0,
    minTargetValue: 0,
    bottleneckVal: 0,
    views: [
      'shift',
      'hour',
    ],
    cells: [],
    selectedCell: null,
  },
  mutations: {
    setLoading: set('loading'),
    setData: set('data'),
    setError: set('error'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentDate: set('currentDate'),
    setDisplayHour: set('displayHour'),
    setCurrentHour: set('currentHour'),
    setSelectedTheme: set('selectedTheme'),
    setShifts: set('shifts'),
    setShiftHours: set('shiftHours'),
    setProductionData: set('productionData'),
    setRowHeader: set('rowHeader'),
    setMachineNames: set('machineNames'),
    setAlarmData: set('alarmData'),
    setDashboardData: set('dashboardData'),
    setStations: set('stations'),
    setLines: set('lines'),
    setLine: set('line'),
    setMachines: set('machines'),
    setSelectedMachines: set('selectedMachines'),
    setMachineRecords: set('machineRecords'),
    settargetsValues: set('targetsValues'),
    setmachineValues: set('machineValues'),
    setactualValues: set('actualValues'),
    settargetsValuessplit: set('targetsValuessplit'),
    setmachineValuessplit: set('machineValuessplit'),
    setactualValuessplit: set('actualValuessplit'),
    setmaxValue: set('maxValue'),
    setminValue: set('minValue'),
    setmaxMachine: set('maxMachine'),
    setminMachine: set('minMachine'),
    setlastValue: set('lastValue'),
    setlastMachineName: set('lastMachineName'),
    setSelectedView: set('selectedView'),
    setMachineCell: set('cells'),
    setSelectedCell: set('selectedCell'),
    setAvailableTime: set('availableTime'),
    setLastTargetValue: set('lastTargetValue'),
    setMaxTargetValue: set('maxTargetValue'),
    setMinTargetValue: set('minTargetValue'),
    setBottleneckVal: set('bottleneckVal'),
    setNotifications: set('notifications'),

  },
  actions: {
    async getServerTime({ commit }) {
      const { data } = await HourService.getCurrentTime();
      if (data?.results) {
        commit('setCurrentTime', data.results);
        return data.results;
      }
      return null;
    },
    async getShifts({ commit, dispatch }) {
      const records = await dispatch('element/getRecords', {
        elementName: 'businesshours',
        query: '?sortquery=sortindex==1',
      }, { root: true });

      if (records?.length) {
        commit('setShifts', records);
        await dispatch('displayHourList', records[0].starttime);
        return true;
      }
      return false;
    },
    async fetchMachines({ commit, dispatch }) {
      const records = await dispatch('element/getRecords', {
        elementName: 'machine',
      }, { root: true });

      if (records?.length) {
        const cells = [];
        records.forEach((ele) => {
          const isThere = cells.includes(ele.machinecell);
          if (!isThere) {
            cells.push(ele.machinecell);
          }
        });
        commit('setMachineCell', cells);
        return true;
      }
      return false;
    },
    async getBusinessTime({ commit, dispatch }) {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch('calendar/getBusinessTime', serverTime, { root: true });
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentDate', +data.date);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          await dispatch('getAvailableTime');
          return true;
        }
      }
      return false;
    },
    async getAvailableTime({ commit, state, getters }) {
      const now = state.currentTime || Date.now();
      const { currentShift } = state;
      const shiftStartTime = getters.getShiftStart(currentShift);
      const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
      if (data) {
        commit('setAvailableTime', now - shiftStartTime - data.results);
      }
      commit('setAvailableTime', now - shiftStartTime);
    },

    // getMachinesForSelectedLine: ({ commit, state }, line) => {
    //   try {
    //     const { machineRecords } = state;
    //     const selectedLine = line || state.line;

    //     if (!selectedLine || !machineRecords.length) {
    //       console.warn('No line selected or no machine records available');
    //       return false;
    //     }

    //     // Get unique masterlines, filtering out null/undefined values
    //     const masterlineSet = new Set(
    //       machineRecords.map((rec) => rec.linename).filter(Boolean),
    //     );

    //     // Collect machines that match either:
    //     // 1. Direct line match
    //     // 2. Masterline match when line is a masterline
    //     const machines = machineRecords
    //       .filter((rec) => (
    //         rec.linename === selectedLine
    //           || (masterlineSet.has(selectedLine) && rec.linename === selectedLine)
    //       ))
    //       .map((rec) => ({
    //         name: rec.machinecode,
    //         isproduction: rec.isproduction || false,
    //       }));

    //     // Set machines in state
    //     commit('setMachines', machines.map((m) => m.name));
    //     const cells = [];
    //     machineRecords.forEach((ele) => {
    //       const isThere = cells.includes(ele.machinecell);
    //       if (!isThere) {
    //         cells.push(ele.machinecell);
    //       }
    //     });
    //     commit('setMachineCell', cells);
    //     // Set default selected machines (those with isproduction=true)
    //     const defaultSelectedMachines = machines
    //       .filter((m) => m.isproduction)
    //       .map((m) => m.name)
    //       .slice(0, 4); // Limit to max 4 machines

    //     if (defaultSelectedMachines.length > 0) {
    //       commit('setSelectedMachines', defaultSelectedMachines);
    //     }
    //     return true;
    //   } catch (error) {
    //     console.error('Error getting machines for line:', error);
    //     return false;
    //   }
    // },

    displayHourList: ({ commit }, startTime) => {
      if (startTime) {
        const timeStringToMinutes = (timeStr) => {
          const [hours, minutes] = timeStr.split(':').map(Number);
          return hours * 60 + minutes;
        };
        const minutesToTimeString = (minutes) => {
          const hrs = Math.floor(minutes / 60) % 24;
          const mins = minutes % 60;
          return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
        };
        const generateTimeRanges = (sTime) => {
          const timeRanges = [];
          let currentTimeMinutes = timeStringToMinutes(sTime);
          for (let i = 0; i < 10; i += 1) { // Generate only required hours
            const rangeStart = minutesToTimeString(currentTimeMinutes);
            const rangeEnd = minutesToTimeString(currentTimeMinutes + 60);
            timeRanges.push(`${rangeStart}-${rangeEnd}`);
            currentTimeMinutes += 60;
          }
          return timeRanges;
        };
        commit('setShiftHours', generateTimeRanges(startTime));
      } else {
        commit('setShiftHours', []);
      }
    },
    async fetchDashboardData({
      commit, state, rootState, dispatch,
    }) {
      const {
        currentDate,
        currentHour,
        selectedView,
        currentShift,
        selectedCell,
      } = state;
      const { activeSite } = rootState.user;
      // const year = Math.floor(currentDate / 10000);
      // const month = Math.floor((currentDate % 10000) / 100);
      // const monthStart = year * 10000 + month * 100 + 1;
      const rawData = {};
      // const payload = {
      //   siteid: activeSite || 36164,
      //   dateVal: currentDate,
      //   hourVal: currentHour,
      // };
      // TODO - remove default Site ID
      let payload = {};
      if (selectedView === 'shift') {
        payload = {
          siteid: activeSite || 37174,
          dateVal: currentDate,
          shiftVal: currentShift,
        };
      } else if (selectedView === 'hour') {
        payload = {
          siteid: activeSite || 37174,
          dateVal: currentDate,
          hourVal: currentHour,
        };
      }
      try {
        /* eslint-disable */
        const data = await dispatch(
          'report/executeReport',
          {
            reportName: REPORTS[selectedView],
            payload,
          },
          { root: true },
        );
        
        const reportData = JSON.parse(data);
          //  console.log('=========naNotifications=============',reportData);
        const naNotifications = reportData.machines
          .filter(item => item.machinecell === selectedCell)
          .filter(item => item.partname === "NA")
          .map(item => `${item.machinename}: ${item.programname}. Model Unassigned.`);
        /* eslint-disable */
        if (reportData && reportData.machines && reportData.machines.length) {
          rawData.machines = reportData.machines.filter((item) => item.machinecell === selectedCell);
        }
           
        const machinename = [];
        const produced = [];
        const timeTarget = [];
        const difference = [];
        let maxVal = -Infinity;
        let minVal = Infinity;
        let maxValMachis = [];
        let minValMachis = [];
        const sortedMachines = rawData.machines.sort((a, b) =>
          (a.machinename || '').localeCompare(b.machinename || '')
        );
        sortedMachines.forEach(machine => {
          let totalProduced = 0;
          let totalTimeTarget = 0;
          let runningTarget = 0;

          if (Array.isArray(machine.production)) {
            machine.production.forEach(item => {
              totalProduced += item.produced || 0;
              totalTimeTarget += item.timeTarget || 0;
              runningTarget += item.runningTarget || 0;
            });
          }
          //calculate target based on machine jph and available time
          console.log('Available Time:', state.availableTime);
          runningTarget = Math.floor(machine.machinejph * (state.availableTime / 3600000));

          machinename.push(machine.machinecode || '');
          produced.push(totalProduced);
          if (selectedView == 'shift') {
            timeTarget.push(runningTarget);
            difference.push(runningTarget - totalProduced);
          } else {
            timeTarget.push(totalTimeTarget);
            difference.push(totalTimeTarget - totalProduced);
          }
          if (totalProduced > maxVal) {
            maxVal = totalProduced;
            maxValMachis = [machine.machinecode];
          } else if (totalProduced === maxVal) {
            maxValMachis.push(machine.machinecode);
          }
          if (totalProduced > 0 && totalProduced < minVal) {
            minVal = totalProduced;
            minValMachis = [machine.machinecode];
          } else if (totalProduced === minVal) {
            minValMachis.push(machine.machinecode);
          }
        });
        
        // Step 3: Split into two groups: 12 and 15
        const group1 = {
          machinename: machinename.slice(0, 12),
          produced: produced.slice(0, 12),
          timeTarget: timeTarget.slice(0, 12)
        };

        const group2 = {
          machinename: machinename.slice(12, 27),
          produced: produced.slice(12, 27),
          timeTarget: timeTarget.slice(12, 27)
        };
        // Only consider machines with non-zero produced for gap calculations
        const nonZeroProducedIndexes = produced
          .map((val, idx) => (val > 0 ? idx : -1))
          .filter(idx => idx !== -1);

        const nonZeroDifferences = nonZeroProducedIndexes.map(idx => difference[idx]);

        const maxGap = nonZeroDifferences.length ? Math.max(...nonZeroDifferences) : null;
        const minGap = nonZeroDifferences.length ? Math.min(...nonZeroDifferences) : null;

        // Find all machines with maxGap and minGap (among non-zero produced)
        const maxMachines = nonZeroProducedIndexes
          .filter(idx => difference[idx] === maxGap)
          .map(idx => machinename[idx]);
        const minMachines = nonZeroProducedIndexes
          .filter(idx => difference[idx] === minGap)
          .map(idx => machinename[idx]);

        // ✅ Get target values separately
        const maxTargetValue = (maxGap !== null && maxGap !== -Infinity)
          ? timeTarget[nonZeroProducedIndexes[nonZeroDifferences.indexOf(maxGap)]]
          : null;

        const minTargetValue = (minGap !== null && minGap !== Infinity)
          ? timeTarget[nonZeroProducedIndexes[nonZeroDifferences.indexOf(minGap)]]
          : null;

        // Get produced value for those machines (all will have the same value)
        const maxMachineValue = (maxGap !== null && maxGap !== -Infinity)
          ? produced[nonZeroProducedIndexes[nonZeroDifferences.indexOf(maxGap)]]
          : null;
        const minMachineValue = (minGap !== null && minGap !== Infinity)
          ? produced[nonZeroProducedIndexes[nonZeroDifferences.indexOf(minGap)]]
          : null;

        // Last machine/group2 logic remains the same
        if (group2.machinename.length > 0) {
        const lastIndex = group2.machinename.length - 1;
        const lastMachineName = group2.machinename[lastIndex];
        const lastProducedValue = group2.produced[lastIndex];
        const lastTargetValue = group2.timeTarget[lastIndex]; // ✅ added
        commit('setlastMachineName', lastMachineName);
        commit('setlastValue', lastProducedValue);
        commit('setLastTargetValue', lastTargetValue);
        commit('setNotifications',naNotifications);
        }else{
        const lastIndex = group1.machinename.length - 1;
        const lastMachineName = group1.machinename[lastIndex];
        const lastProducedValue = group1.produced[lastIndex];
        const lastTargetValue = group1.timeTarget[lastIndex]; // ✅ added
        commit('setlastMachineName', lastMachineName);
        commit('setlastValue', lastProducedValue);
        commit('setLastTargetValue', lastTargetValue);
        commit('setNotifications',naNotifications);
        }
        let bottleNeckCol = maxTargetValue - maxMachineValue;
        commit('setMinTargetValue', minTargetValue);
        commit('setMaxTargetValue', maxTargetValue);
        commit('setmaxMachine', minMachines);
        commit('setBottleneckVal', bottleNeckCol);
        commit('setminMachine', maxMachines);
        commit('setmaxValue', minMachineValue);
        commit('setminValue', maxMachineValue);
        commit('setmachineValues', group1.machinename);
        commit('setactualValues', group1.produced);
        commit('settargetsValues', group1.timeTarget);
        commit('setmachineValuessplit', group2.machinename);
        commit('setactualValuessplit', group2.produced);
        commit('settargetsValuessplit', group2.timeTarget);

        commit('setDashboardData', response);
        const stations = response.stations.map((station) => station.name);
        commit('setStations', stations);
         commit('setNotifications',naNotifications);
         
        commit('setError', '');
      } catch (error) {
        commit('setError', error.message);
      }
    },
    // initializeFromUrl: ({ commit, dispatch }, { line, machines }) => {
    //   if (line) {
    //     commit('setLine', line);
    //     if (machines) {
    //       commit('setSelectedMachines', machines.split(','));
    //     }
    //     return dispatch('getMachinesForSelectedLine', line);
    //   }
    //   return Promise.resolve();
    // },
  },
  getters: {
    getJPHData: (state, getters) => (station) => {
      const stationData = state.dashboardData?.stations?.find((s) => s.name === station);
      if (!stationData) {
        return { actual: [], target: [], times: [] };
      }
      const shiftHours = getters.getShiftHours.map((hour) => hour.replace(/\s+/g, ''));
      // Create a mapping of times to data
      const timeMap = {};
      stationData.jph_data.forEach((entry) => {
        const formattedTime = entry.time.replace(/\s+/g, '');
        timeMap[formattedTime] = { actual: entry.actual, target: entry.target };
      });
      return {
        actual: shiftHours.map((hour) => (timeMap[hour] ? timeMap[hour].actual : null)),
        target: shiftHours.map((hour) => (timeMap[hour] ? timeMap[hour].target : null)),
        times: shiftHours,
      };
    },
    getBottleneckStations: (state) => (state.dashboardData?.bottleneck_stations || [])
      .filter((station) => station.line === state.line && station.averagecycletime > 0)
      .map((station) => ({
        ...station,
        averagecycletime: parseFloat((station.averagecycletime / 60).toFixed(1)),
      })),
    isLoading: (state) => state.loading,
    hasError: (state) => state.error,
    getStations: (state) => (
      state.stations.length ? state.stations : ['Station 1', 'Station 2', 'Station 3', 'Station 4']
    ),
    getZone: (state) => state.dashboardData?.zone || 'Unknown Zone',
    getShiftHours: (state) => state.shiftHours || [],
    getShiftStart: ({ shifts, currentDate }) => (shiftName) => {
      const currentShift = shifts
        .sort((a, b) => a.sortindex - b.sortindex)
        .find((s) => s.shift === shiftName);

      const [hr, min] = currentShift.starttime.split(':');
      const dateStr = currentDate.toString();
      const year = parseInt(dateStr.substring(0, 4), 10);
      const month = parseInt(dateStr.substring(4, 6), 10) - 1; // month is 0-based in JS
      const day = parseInt(dateStr.substring(6, 8), 10);

      return new Date(year, month, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    }

  },
});
