/* eslint-disable guard-for-in, no-restricted-syntax, no-underscore-dangle, no-else-return */
import { set } from '@shopworx/services/util/store.helper';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    currentTime: null,
    currentShift: null,
    currentDate: null,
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
    async getBusinessTime({ commit, dispatch }) {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch('calendar/getBusinessTime', serverTime, { root: true });
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentDate', +data.date);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          return true;
        }
      }
      return false;
    },

    getMachinesForSelectedLine: ({ commit, state }, line) => {
      try {
        const { machineRecords } = state;
        const selectedLine = line || state.line;

        if (!selectedLine || !machineRecords.length) {
          console.warn('No line selected or no machine records available');
          return false;
        }

        // Get unique masterlines, filtering out null/undefined values
        const masterlineSet = new Set(
          machineRecords.map((rec) => rec.linename).filter(Boolean),
        );

        // Collect machines that match either:
        // 1. Direct line match
        // 2. Masterline match when line is a masterline
        const machines = machineRecords
          .filter((rec) => (
            rec.linename === selectedLine
              || (masterlineSet.has(selectedLine) && rec.linename === selectedLine)
          ))
          .map((rec) => ({
            name: rec.machinecode,
            isproduction: rec.isproduction || false,
          }));

        // Set machines in state
        commit('setMachines', machines.map((m) => m.name));

        // Set default selected machines (those with isproduction=true)
        const defaultSelectedMachines = machines
          .filter((m) => m.isproduction)
          .map((m) => m.name)
          .slice(0, 4); // Limit to max 4 machines

        if (defaultSelectedMachines.length > 0) {
          commit('setSelectedMachines', defaultSelectedMachines);
        }
        return true;
      } catch (error) {
        console.error('Error getting machines for line:', error);
        return false;
      }
    },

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
      const { activeSite } = rootState.user;
      const { currentDate, currentHour } = state;
      // const year = Math.floor(currentDate / 10000);
      // const month = Math.floor((currentDate % 10000) / 100);
      // const monthStart = year * 10000 + month * 100 + 1;
      let rawData;
      // TODO - remove default customer ID
      const payload = {
        siteid: activeSite || 36164,
        dateVal: currentDate,
        hourVal: currentHour,
      };
      try {
        const data = await dispatch(
          'report/executeReport',
          {
            reportName: 'hourlyliveshopfloor',
            payload,
          },
          { root: true },
        );
        const reportData = JSON.parse(data);
        /* eslint-disable */
        if (reportData && reportData.machines && reportData.machines.length) {
          rawData = reportData;
        } else {
          // TODO - remove dummy data
         rawData = {
            machines: [
              {
                "machinecode": "BM-1-JMV-60",
                "machinename": "BM-1-JMV-60",
                "machinecell": "PLC3",
                "eaid": "cc:82:7f:59:87:74_M1",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "BM-2-JMV-20",
                "machinename": "BM-2-JMV-20",
                "machinecell": "PLC3",
                "eaid": "cc:82:7f:59:87:74_M2",
                "runtime": 351230,
                "performance": 150,
                "quality": 100,
                "updatedAt": 1752145283564,
                "production": [
                  {
                    "planid": "100-6158",
                    "partname": "SFG - CAIXA TERMICA LIKE IT- OUTER-INNER BODY",
                    "color": "Red MB",
                    "produced": 7,
                    "timeTarget": 15
                  },
                  {
                    "planid": "100-6158",
                    "partname": "SFG - CAIXA TERMICA LIKE IT- OUTER-INNER BODY",
                    "color": "Red MB",
                    "produced": 7,
                    "timeTarget": 15
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "BM-3-JMV-05",
                "machinename": "BM-3-JMV-05",
                "machinecell": "PLC3",
                "eaid": "cc:82:7f:59:87:74_M3",
                "runtime": 339524,
                "performance": 100,
                "quality": 100,
                "updatedAt": 1752145302770,
                "production": [
                  {
                    "planid": "100-6159",
                    "partname": "Sfg- Termica Flor Do Sol Pequena Lid",
                    "color": "White MB",
                    "produced": 18,
                    "timeTarget": 14
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-1-CLF-1200",
                "machinename": "IM-1-CLF-1200",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M1",
                "runtime": 155695,
                "performance": 300,
                "quality": 100,
                "updatedAt": 1752145305958,
                "production": [
                  {
                    "planid": "100-6165",
                    "partname": "SFG - CADEIRA MODERNA",
                    "color": "Black MB",
                    "produced": 3,
                    "timeTarget": 0
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-10-HT-530",
                "machinename": "IM-10-HT-530",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M10",
                "runtime": 0,
                "performance": 0,
                "quality": 100,
                "updatedAt": 1752145151718,
                "production": [],
                "downtimestart": 1752145200246,
                "downsince": 1752143578544,
                "downreason": "No reason",
                "machinestatus": "DOWN"
              },
              {
                "machinecode": "IM-11-OMG-350",
                "machinename": "IM-11-OMG-350",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M11",
                "runtime": 0,
                "performance": 0,
                "quality": 100,
                "updatedAt": 1752145144671,
                "production": [],
                "downtimestart": 1752145200246,
                "downsince": 1752144972790,
                "downreason": "No reason",
                "machinestatus": "DOWN"
              },
              {
                "machinecode": "IM-12-CLF-285",
                "machinename": "IM-12-CLF-285",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M12",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-13-HT-250",
                "machinename": "IM-13-HT-250",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M13",
                "runtime": 151652,
                "performance": 50,
                "quality": 100,
                "updatedAt": 1752145310428,
                "production": [
                  {
                    "planid": "100-6128",
                    "partname": "SFG - MARMITA QUADRADA MEDIA BOTTOM",
                    "color": "Transparent",
                    "produced": 3,
                    "timeTarget": 10
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-14-CLF-275",
                "machinename": "IM-14-CLF-275",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M14",
                "runtime": 170683,
                "performance": 0,
                "quality": 100,
                "updatedAt": 1752145334471,
                "production": [
                  {
                    "planid": "100-6179",
                    "partname": "SFG - BACIA OVAL COM TAMPA BOTTOM",
                    "color": "Apple Green MB",
                    "produced": 0,
                    "timeTarget": 1
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-15-CLF-180",
                "machinename": "IM-15-CLF-180",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M15",
                "runtime": 132607,
                "performance": 100,
                "quality": 100,
                "updatedAt": 1752145303870,
                "production": [
                  {
                    "planid": "100-6207",
                    "partname": "Sfg - Caixa Kwanza Pequena - Tampa",
                    "color": "Orange MB",
                    "produced": 10,
                    "timeTarget": 16
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-16-CLF-180",
                "machinename": "IM-16-CLF-180",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M16",
                "runtime": 177604,
                "performance": 100,
                "quality": 100,
                "updatedAt": 1752145327975,
                "production": [
                  {
                    "planid": "100-6193",
                    "partname": "Bandeja Novo",
                    "color": "Apple Green MB",
                    "produced": 3,
                    "timeTarget": 1
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-17-WIND-180",
                "machinename": "IM-17-WIND-180",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:f1_M1",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-18-HT-250",
                "machinename": "IM-18-HT-250",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:f1_M2",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-19-HT-250",
                "machinename": "IM-19-HT-250",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M3",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-2-CLF-1200",
                "machinename": "IM-2-CLF-1200",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M2",
                "runtime": 121069,
                "performance": 200,
                "quality": 100,
                "updatedAt": 1752145324921,
                "production": [
                  {
                    "planid": "100-6188",
                    "partname": "Sfg- Mesa Moderna 60x90 - TOP",
                    "color": "Royal Blue MB",
                    "produced": 16,
                    "timeTarget": 14
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-20-HT-360",
                "machinename": "IM-20-HT-360",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M4",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-21-HT-360",
                "machinename": "IM-21-HT-360",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M5",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-22-HT-250",
                "machinename": "IM-22-HT-250",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M6",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-23-HT-250",
                "machinename": "IM-23-HT-250",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M7",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-24-CLF-180",
                "machinename": "IM-24-CLF-180",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M8",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-25-CLF-120",
                "machinename": "IM-25-CLF-120",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M9",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-26-CLF-120",
                "machinename": "IM-26-CLF-120",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M10",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-27-CLF-120",
                "machinename": "IM-27-CLF-120",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M11",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-28-CLF-180",
                "machinename": "IM-28-CLF-180",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M12",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-29-HT-120",
                "machinename": "IM-29-HT-120",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M13",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
              {
                "machinecode": "IM-3-OMG-775",
                "machinename": "IM-3-OMG-775",
                "machinecell": "Cell-1",
                "eaid": "cc:82:7f:2b:f7:46_M3",
                "runtime": 143562,
                "performance": 200,
                "quality": 100,
                "updatedAt": 1752145324917,
                "production": [
                  {
                    "planid": "100-6099",
                    "partname": "CADEIRA BODA",
                    "color": "Royal Blue MB",
                    "produced": 2,
                    "timeTarget": 0
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "UP"
              },
              {
                "machinecode": "IM-30-HT-200",
                "machinename": "IM-30-HT-200",
                "machinecell": "Cell-2",
                "eaid": "cc:82:7f:2b:f7:f1_M14",
                "runtime": 0,
                "performance": 0,
                "quality": 0,
                "updatedAt": 0,
                "production": [
                  {
                    "planid": "100-6158",
                    "partname": "SFG - CAIXA TERMICA LIKE IT- OUTER-INNER BODY",
                    "color": "Red MB",
                    "produced": 12,
                    "timeTarget": 15
                  }
                ],
                "downtimestart": "-",
                "downsince": "-",
                "downreason": "No reason",
                "machinestatus": "NOPLAN"
              },
            ],
            "records": 27
          };
        }
        const machinename = [];
        const produced = [];
        const timeTarget = [];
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

          if (Array.isArray(machine.production)) {
            machine.production.forEach(item => {
              totalProduced += item.produced || 0;
              totalTimeTarget += item.timeTarget || 0;
            });
          }

          machinename.push(machine.machinename || '');
          produced.push(totalProduced);
          timeTarget.push(totalTimeTarget);

          if (totalProduced > maxVal) {
            maxVal = totalProduced;
            maxValMachis = [machine.machinename];
          } else if (totalProduced === maxVal) {
            maxValMachis.push(machine.machinename);
          }
          if (totalProduced < minVal) {
            minVal = totalProduced;
            minValMachis = [machine.machinename];
          } else if (totalProduced === minVal) {
            minValMachis.push(machine.machinename);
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
        const lastIndex = group2.machinename.length - 1;
        const lastMachineName = group2.machinename[lastIndex];
        const lastProducedValue = group2.produced[lastIndex];
        // console.log('Last Machine Name:', lastMachineName);
        // console.log('Last Produced Value:', lastProducedValue);
        // console.log('Max Produced:', maxVal);
        // console.log('Machines with Max Produced:', maxValMachis);
        // console.log('Min Produced:', minVal);
        // console.log('Machines with Min Produced:', minValMachis);
        // console.log("Group 1 (12 machines):", group1);
        // console.log("Group 2 (15 machines):", group2);
        commit('setlastValue', lastProducedValue);
        commit('setlastMachineName', lastMachineName);
        commit('setmaxMachine', maxValMachis);
        commit('setminMachine', minValMachis);
        commit('setmaxValue', maxVal);
        commit('setminValue', minVal);
        commit('setmachineValues', group1.machinename);
        commit('setactualValues', group1.produced);
        commit('settargetsValues', group1.timeTarget);
        commit('setmachineValuessplit', group2.machinename);
        commit('setactualValuessplit', group2.produced);
        commit('settargetsValuessplit', group2.timeTarget);

        commit('setDashboardData', response);
        const stations = response.stations.map((station) => station.name);
        commit('setStations', stations);
        commit('setError', '');
      } catch (error) {
        commit('setError', error.message);
      }
    },
    initializeFromUrl: ({ commit, dispatch }, { line, machines }) => {
      if (line) {
        commit('setLine', line);
        if (machines) {
          commit('setSelectedMachines', machines.split(','));
        }
        return dispatch('getMachinesForSelectedLine', line);
      }
      return Promise.resolve();
    },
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
  },
});
