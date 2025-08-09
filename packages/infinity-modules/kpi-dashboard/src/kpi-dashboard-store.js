/* eslint-disable */
import { set, toggle, reactiveSetArray } from '@shopworx/services/util/store.helper';
import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';
// working
// function getFilteredMachines(reportData = [], filterMachine = [], thisShift = []) {
//   // Normalize shift input to array
//   let shiftArray = [];

//   if (typeof thisShift === 'string') {
//     shiftArray = thisShift.split(',').map(s => s.trim());
//   } else if (Array.isArray(thisShift)) {
//     shiftArray = thisShift.map(s => s.trim());
//   } else {
//     console.warn('Invalid shift format in getFilteredMachines');
//     return [];
//   }

//   if (!Array.isArray(reportData) || !Array.isArray(filterMachine)) {
//     console.warn('Invalid reportData or filterMachine in getFilteredMachines');
//     return [];
//   }

//   const grouped = {};

//   reportData.forEach(item => {
//     const { machinename, shift, availability } = item;

//     if (filterMachine.includes(machinename) && shiftArray.includes(shift)) {
//       const key = `${machinename}|${shift}`;

//       if (!grouped[key]) {
//         grouped[key] = { machinename, shift, total: 0, count: 0 };
//       }

//       grouped[key].total += availability;
//       grouped[key].count += 1;
//     }
//   });

//   return Object.values(grouped).map(item => ({
//     machinename: item.machinename,
//     shift: item.shift,
//     a: Math.round((item.total / item.count) * 100) / 100,
//   }));
// }
// shiftwise ope
function calculateTotalUtilization(data) {
  let totalRuntime = 0;
  let totalShiftAvailableTime = 0;

  data.forEach(entry => {
    totalRuntime += entry.runtime || 0;
    totalShiftAvailableTime += entry.shiftAvailableTime || 0;
  });

  const totalUtilization = totalShiftAvailableTime > 0
    ? (totalRuntime / totalShiftAvailableTime) * 100
    : 0;

  return {
    totalRuntime,
    totalShiftAvailableTime,
    totalUtilization: Math.round(totalUtilization * 100) / 100, // rounded to 2 decimals
  };
}
function getFilteredMachinesShiftwiseOpe(reportData = [], filterMachine = [], thisShift = []) {
  // Normalize shift input to array
  let shiftArray = [];

  if (typeof thisShift === 'string') {
    shiftArray = thisShift.split(',').map(s => s.trim());
  } else if (Array.isArray(thisShift)) {
    shiftArray = thisShift.map(s => s.trim());
  } else {
    console.warn('Invalid shift format in getFilteredMachines');
    return [];
  }

  if (!Array.isArray(reportData) || !Array.isArray(filterMachine)) {
    console.warn('Invalid reportData or filterMachine in getFilteredMachines');
    return [];
  }

  const grouped = {};

  reportData.forEach(item => {
    const { machinename, shift, date, produced, target } = item;

    if (filterMachine.includes(machinename) && shiftArray.includes(shift)) {
      const key = `${machinename}|${shift}|${date}`;

      if (!grouped[key]) {
        grouped[key] = {
          machinename,
          shift,
          date,
          totalProduced: 0,
          totalTarget: 0,
        };
      }

      grouped[key].totalProduced += produced;
      grouped[key].totalTarget += target;
    }
  });

  return Object.values(grouped).map(item => {
    const availabilityPercent = item.totalTarget > 0
      ? Math.round((item.totalProduced / item.totalTarget) * 10000) / 100 // rounded to 2 decimal places
      : 0;

    return {
      machinename: item.machinename,
      shift: item.shift,
      date: item.date,
      produced: item.totalProduced,
      target: item.totalTarget,
      a: availabilityPercent,
    };
  }).sort((a, b) => a.machinename.localeCompare(b.machinename));
}

// utilization
function getFilteredMachines(reportData = [], filterMachine = [], thisShift = []) {
  // Normalize shift input to array
  let shiftArray = [];

  if (typeof thisShift === 'string') {
    shiftArray = thisShift.split(',').map(s => s.trim());
  } else if (Array.isArray(thisShift)) {
    shiftArray = thisShift.map(s => s.trim());
  } else {
    console.warn('Invalid shift format in getFilteredMachines');
    return [];
  }

  if (!Array.isArray(reportData) || !Array.isArray(filterMachine)) {
    console.warn('Invalid reportData or filterMachine in getFilteredMachines');
    return [];
  }

  const grouped = {};

  reportData.forEach(item => {
    const { machinename, shift, date, availability } = item;

    if (filterMachine.includes(machinename) && shiftArray.includes(shift)) {
      const key = `${machinename}|${shift}|${date}`;

      if (!grouped[key]) {
        grouped[key] = { machinename, shift, date, total: 0, count: 0 };
      }

      grouped[key].total += availability;
      grouped[key].count += 1;
    }
  });

  return Object.values(grouped).map(item => ({
    machinename: item.machinename,
    shift: item.shift,
    date: item.date,
    a: Math.round((item.total / item.count) * 100) / 100,
  })).sort((a, b) => a.machinename.localeCompare(b.machinename));;
}
// cycletime
function getFilteredMachinescycletime(reportData = [], filterMachine = [], thisShift = []) {
  // Normalize shift input to array
  let shiftArray = [];

  if (typeof thisShift === 'string') {
    shiftArray = thisShift.split(',').map(s => s.trim());
  } else if (Array.isArray(thisShift)) {
    shiftArray = thisShift.map(s => s.trim());
  } else {
    console.warn('Invalid shift format in getFilteredMachines');
    return [];
  }

  if (!Array.isArray(reportData) || !Array.isArray(filterMachine)) {
    console.warn('Invalid reportData or filterMachine in getFilteredMachines');
    return [];
  }

  const groupedByMachine = {};

  reportData.forEach(item => {
    const { machinename, shift, produced, target } = item;

    if (filterMachine.includes(machinename) && shiftArray.includes(shift)) {
      if (!groupedByMachine[machinename]) {
        groupedByMachine[machinename] = {
          machinename,
          totalProduced: 0,
          totalTarget: 0,
        };
      }

      groupedByMachine[machinename].totalProduced += Number(produced) || 0;
      groupedByMachine[machinename].totalTarget += Number(target) || 0;
    }
  });

  return Object.values(groupedByMachine).map(item => {
    const { machinename, totalProduced, totalTarget } = item;
    const percentage = totalTarget > 0
      ? Math.round((totalProduced / totalTarget) * 10000) / 100 // Rounded to 2 decimals
      : 0;

    return {
      machinename,
      produced: totalProduced,
      target: totalTarget,
      a:percentage
    };
  }).sort((a, b) => a.machinename.localeCompare(b.machinename));
}



function filterChartOptionsByMachines(chartOptions, Filtermachine) {
    
  const originalCategories = chartOptions.xAxis.categories;
  const originalData = chartOptions.series[1].data;

  // Create filtered arrays
  const filteredCategories = [];
  const filteredData = [];

  originalCategories.forEach((machineName, index) => {
    if (Filtermachine.includes(machineName)) {
      filteredCategories.push(machineName);
      filteredData.push(originalData[index]);
    }
  });

  // Update chartOptions in-place or return new object
  chartOptions.xAxis.categories = filteredCategories;
  chartOptions.series[1].data = filteredData;
// console.log("==chartOptions123==============>",chartOptions)
  return chartOptions;
}

export default ({
  namespaced: true,
  state: {
    loading: false,
    drawer: false,
    cycleTime:null,
    productionLoading: false,
    downtimeLoading: false,
    lastRefreshedAt: null,
    thisShift: null,
    thisLine:null,
    thisDate: null,
    thisStart: null,
    thisEnd: null,
    previousShift: null,
    previousDate: null,
    currentShift: null,
    currentDate: null,
    shifts: [],
    machines: [],
    machinesrecord: [],
    cycleTimeTabel:null,
    operators: [],
    rejectionReasons: [],
    downtimeReasons: [],
    shiftAvailabletime: [],
    machinerecords:[],
    thisShiftSummary: null,
    thisShiftSummarynew: null,
    thisTargetActual:null,
thisTargetActualc:null,
    thisTargetproduceShift:null,
    thisTargetproduceculu:null,
    thisCycleTimeAnalysis:null,
    previousShiftSummary: null,
    productionList: [],
    downtimeList: [],
    downtimeByMachine: null,
    downtimeByReason: null,
    productionByMachine: null,
    targetByMachine: null,
    rejectionByMachine: null,
    rejectionByReason: null,
    opePer: null,
    totalUtilizationCal: null,
  },
  mutations: {
    setLoading: set('loading'),
    setCycleTimeTabel:set('cycleTimeTabel'),
    setthisCycleTimeAnalysis:set('thisCycleTimeAnalysis'),
    setProductionLoading: set('productionLoading'),
    setDrawer: set('drawer'),
    toggleDrawer: toggle('drawer'),
    setDowntimeLoading: set('downtimeLoading'),
    setLastRefreshedAt: set('lastRefreshedAt'),
    setThisShift: set('thisShift'),
    setThisLine: set('thisLine'),
    setThisDate: set('thisDate'),
    setThisStart: set('thisStart'),
    setThisEnd: set('thisEnd'),
    setPreviousShift: set('previousShift'),
    setPreviousDate: set('previousDate'),
    setCurrentShift: set('currentShift'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setMachines: set('machines'),
    setFilterMachine:set('Filtermachine'),
    setMachinesRecord: set('machinesrecord'),
    setMachine: reactiveSetArray('machines'),
    setOperators: set('operators'),
    setRejectionReasons: set('rejectionReasons'),
    setDowntimeReasons: set('downtimeReasons'),
    setShiftAvailabletime: set('shiftAvailabletime'),
    setmachinerecords: set('machinerecords'),
    setThisShiftSummary: set('thisShiftSummary'),
    setThisShiftSummarynew: set('thisShiftSummarynew'),
    setThisTargetActual: set('thisTargetActual'),
    setThisTargetActualc: set('thisTargetActualc'),
    setThisTargetProduceShift: set('thisTargetproduceShift'),
    setthisTargetproduceculu: set('thisTargetproduceculu'),
    setPreviousShiftSummary: set('previousShiftSummary'),
    setProductionList: set('productionList'),
    setDowntimeList: set('downtimeList'),
    setDowntimeByMachine: set('downtimeByMachine'),
    setDowntimeByReason: set('downtimeByReason'),
    setProductionByMachine: set('productionByMachine'),
    setTargetByMachine: set('targetByMachine'),
    setRejectionByMachine: set('rejectionByMachine'),
    setRejectionByReason: set('rejectionByReason'),
    setOpePer: set('opePer'),
    setTotalUtilizationCal:set('totalUtilizationCal'),
    setCycleTime:set('cycleTime'),
    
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
    getMachines: async ({
      commit,
      dispatch,
      rootState,
      state,
    }) => {
      const { activeSite } = rootState.user;
      const { currentDate, currentShift } = state;
      const payload = {
        siteid: activeSite,
        dateVal: currentDate,
        shiftVal: currentShift,
      };
      const records = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftliveshopfloor',
          payload,
        },
        { root: true },
      );
      if (records) {
        const { machines } = JSON.parse(records);
        const data = sortArray(machines, 'machinename');
        commit('setMachines', data);
        return true;
      }
      return false;
    },
    fetchMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'machine',
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setMachinesRecord', records);
        // console.log("=================?",records)
        return true;
      }
      return false;
    },
    getOperators: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'operator' },
        { root: true },
      );
      if (records) {
        const operators = sortArray(records, 'operatorcode');
        commit('setOperators', operators);
        return true;
      }
      return false;
    },

    getRejectionReasons: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'rejectionreasons' },
        { root: true },
      );
      if (records) {
        let reasons = sortArray(records, 'reasonname');
        reasons = reasons.map(({
          category,
          department,
          reasoncode,
          reasonname,
        }) => ({
          category,
          department,
          reasoncode,
          reasonname,
        }));
        commit('setRejectionReasons', reasons);
        return true;
      }
      return false;
    },

    getDowntimeReasons: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'downtimereasons' },
        { root: true },
      );
      if (records) {
        commit('setDowntimeReasons', records);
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

    getAvailableTime: async ({ state, getters }) => {
      const now = new Date().getTime();
      const { thisShift } = state;
      const shiftStartTime = getters.getShiftStart(thisShift);
      const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
      if (data) {
        return now - shiftStartTime - data.results;
      }
      return now - shiftStartTime;
    },

    getDashboardData: async ({ commit, dispatch }) => {
      commit('setLoading', true);
      await dispatch('getShiftAvailableTime');
      await dispatch('getMahine');
      await Promise.all([
        dispatch('getThisShfitSummary'),
        dispatch('getPreviousShfitSummary'),
        dispatch('getShiftProduction'),
        dispatch('getShiftDowntime'),
        dispatch('getDowntimeByMachine'),
        dispatch('getDowntimeByReason'),
        dispatch('getProductionByMachine'),
        dispatch('getTargetByMachine'),
        dispatch('getRejectionByMachine'),
        dispatch('getRejectionByReason'),
      ]);
      commit('setLastRefreshedAt', new Date().toLocaleTimeString('en-GB'));
      commit('setLoading', false);
    },

    getShiftAvailableTime: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'shiftwiseavailabletime' },
        { root: true },
      );
      if (records) {
        commit('setShiftAvailabletime', records);
        return true;
      }
      return false;
    },

    getMahine: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records) {
        // console.log("============my machine records",records);
        commit('setmachinerecords', records);
        return true;
      }
      return false;
    },
    getThisShfitSummary: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      commit('setThisShiftSummary', null);
      commit('setThisShiftSummarynew', null);
      commit('setThisTargetActual', null);
        commit('setThisTargetActualc', null);
      commit('setThisTargetProduceShift', null);
      commit('setthisTargetproduceculu', null);
      commit('setCycleTimeTabel', null);
      commit('setthisCycleTimeAnalysis',null)
       commit('setOpePer',null)
       commit('setTotalUtilizationCal',null)
       commit('setCycleTime', null);
 
      const { activeSite } = rootState.user;
      const {
        thisDate,
        thisStart,
        thisEnd,
        Filtermachine,
        thisShift,
        shiftAvailabletime,
        thisLine,
        currentDate,
        currentShift,
        machinesrecord
      } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      // console.log("========thisEnd==========>",Filtermachine);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftoee', 
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
        const data1 = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftwisemachineperformance', 
          payload: {
            siteid: activeSite,
            start: parseInt(thisStart.replace(/-/g, '')),
            end: parseInt(thisEnd.replace(/-/g, '')),
          },
        },
        { root: true },
      );
        const data2 = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftanalysis', 
          payload: {
            siteid: activeSite,
            start: parseInt(thisStart.replace(/-/g, '')),
            end: parseInt(thisEnd.replace(/-/g, '')),
          },
        },
        { root: true },
      );
      // console.log("==============thisLine================>",thisLine)
      const data3 = await dispatch(
        'report/executeReport',
        {
          reportName: 'cycletimeanalysis', 
          payload: {
            siteid: activeSite,
            dateVal: parseInt(thisStart.replace(/-/g, '')),
           shiftVal: `{${thisShift}}`,
            partFilter: `{${thisLine}}`
          },
        },
        { root: true },
      );
      if (data) {
        let { machines } = JSON.parse(data);
//         if(Filtermachine !== undefined){
//          machines = machines.filter(machine =>
//     Filtermachine.includes(machine.machinename)
//   );
// }
 let  rawJson= JSON.parse(data1);
  let  rawJson2= JSON.parse(data2);
  let  rawJson3= JSON.parse(data3);
    // console.log("=======rawJson3.convertedData=====d=ss=====>",typeof Filtermachine);
    // console.log("=======rawJson3.convertedData=====d=ss=====>", Filtermachine);
   
//     // Step 1: Filter rawJson3 data by machines listed in Filtermachine array
const PerCycleTime = (rawJson3.cycletimebymachines || []).filter(item =>
  Filtermachine.includes(item.machinename)
);

// Step 2: Get machines where isope === true
const filteredMachines1 = machinesrecord.filter(machine => machine.isope === true);

// Step 3: Filter PerCycleTime to only include those isope machines
const matchedCycleData = PerCycleTime.filter(item =>
  filteredMachines1.some(machine => machine.machinename === item.machinename)
);

// Step 4: Sum stdcycletime and duration
let totalStdCycleTime = 0;
let totalDuration = 0;

matchedCycleData.forEach(item => {
  totalStdCycleTime += parseFloat(item.stdcycletime) || 0;
  totalDuration += parseFloat(item.duration) || 0;
});

// Step 5: Calculate percentage
const percentage = totalStdCycleTime === 0
  ? 0
  : (totalDuration / totalStdCycleTime) * 100;

// Step 6: Format and commit
const cycleTimePersetange = percentage.toFixed(0) || 0;
// console.log('Matched Machines:', matchedCycleData);
// console.log('Total Std Cycle Time:', totalStdCycleTime);
// console.log('Total Duration:', totalDuration);
// console.log('Cycle Efficiency %:', opePersetange);
 commit('setCycleTime', cycleTimePersetange);


  // console.log("==data1 ==========>",rawJson)
    // console.log("==rawJson3   ==========>",rawJson3)
//   const reportData = [
//   {
//     date: "14-7-2025",
//     shift: "Shift1",
//     machinename: "IM-6-OMG-450",
//     availability: 72.53,
//     performance: 86.28,
//     quality: 100,
//     oee: 62.58
//   },
//   {
//     date: "14-7-2025",
//     shift: "Shift1",
//     machinename: "IM-7-CLF-400",
//     availability: 57.53,
//     performance: 58.33,
//     quality: 100,
//     oee: 33.56
//   }
// ]; // your full JSON response
const thisShift1 = thisShift;
// console.log("==Filtermachine==== thisShift ==========>",thisShift)
// console.log("=============result rawJson=======",rawJson);
// console.log("============= Filtermachine=======",Filtermachine);
// console.log("============= thisShift=======",thisShift);
const utilization = calculateTotalUtilization(rawJson.reportData);
// console.log("===========utilization========",utilization.totalUtilization); // % utilization
  commit('setTotalUtilizationCal',utilization.totalUtilization)
const result1 = getFilteredMachines(rawJson.reportData, Filtermachine, thisShift1);
const result2 = getFilteredMachinescycletime(rawJson2.reportData, Filtermachine, thisShift1);
const result3 = getFilteredMachinesShiftwiseOpe(rawJson2.reportData, Filtermachine, thisShift1);
// console.log("===========result3 shiftwisw==========>",result3);
const filteredMachines = machinesrecord.filter(machine => machine.isope === true);

const updatedResult2 = result2.map(item => {
  const matchedMachine = machinesrecord.find(m => m.machinename === item.machinename);
  return {
    ...item,
    targetLine: matchedMachine ? parseFloat(matchedMachine.target) || 0 : 0,
  };
});
const updatedResultShiftwise = result3.map(item => {
  const matchedMachine = machinesrecord.find(m => m.machinename === item.machinename);
  return {
    ...item,
    targetLine: matchedMachine ? parseFloat(matchedMachine.target) || 100 : 40,
  };
});

// console.log("===========updatedResultShiftwise shiftwisw==========>",updatedResultShiftwise);
// const match = result2.find(machine =>
//   filteredMachines.some(fm => fm.machinename === machine.machinename)
// );

        // console.log("=======filterdata=====d======>",filterdata);
        let workingTime = 0;
        if (currentDate === date && currentShift === thisShift) {
          workingTime = await dispatch('getAvailableTime');
        } 
        // else {
        //   workingTime = shiftAvailabletime
        //     .find((s) => s.displayshift === thisShift)
        //     .availabletimeinms;
        // }
        machines = machines.map((m) => {
          const a = workingTime === 0 ? 0 : (m.runtime / workingTime) * 100;
          const p = m.target === 0 ? 0 : (m.produced / m.target) * 100;
          const q = m.produced === 0 ? 0 : ((m.produced - m.rejected) / m.produced) * 100;
          const oee = (a * p * q) / 10000;
          return {
            ...m,
            workingTime,
            a,
            p,
            q,
            oee,
          };
        });
        machines = sortArray(machines, 'machinename');
        const result = machines.reduce((acc, cur) => {
          acc.produced += cur.produced;
          acc.rejected += cur.rejected;
          acc.target += cur.target;
          acc.runtime += cur.runtime;
          acc.workingTime += cur.workingTime;
          return acc;
        }, {
          produced: 0,
          rejected: 0,
          target: 0,
          runtime: 0,
          workingTime: 0,
        });
        const a = result.workingTime === 0 ? 0 : (result.runtime / result.workingTime) * 100;
        const p = result.target === 0 ? 0 : (result.produced / result.target) * 100;
        // eslint-disable-next-line
        const q = result.produced === 0 ? 0 : ((result.produced - result.rejected) / result.produced) * 100;
        const oee = (a * p * q) / 10000;
          // console.log("=======a=====d=ss=====>",a);
          // console.log("=======p=====d=ss=====>",p);
          // console.log("=======q=====d=ss=====>",q);
          // console.log("=======oee=====d=ss=====>",oee);
          //    console.log("=======machines=====d=ss=====>",machines);
         commit('setThisShiftSummary', {
          a,
          p,
          q,
          oee,
          machines,
        });
          // console.log("=======result1=====d=ss=====>",result1);
          commit('setThisShiftSummarynew', {result1});
          commit('setThisTargetActual', {result2});
          commit('setThisTargetActualc', {updatedResult2});
          commit('setThisTargetProduceShift', {updatedResultShiftwise});
          commit('setthisTargetproduceculu', {result3});

          //  console.log("=======rawJson3.cycletimeeff=====d=ss=====>",rawJson3.cycletimeeff);
// const convertedData = rawJson3.durationdata.map(item => ({
//   machinename: item.machinename,
//   a: item.duration
// }));
const shiftList = 'Shift A,Shift B,Shift C';
const shiftArray = thisShift1.split(','); // Convert string to array

const convertedData = rawJson3.durationdata
  .filter(item =>
    Filtermachine.includes(item.machinename)
  )
  .sort((a, b) => a.machinename.localeCompare(b.machinename))
 .map(item => {
  const matchedMachine = machinesrecord.find(m => m.machinename === item.machinename);
  return {
    machinename: item.machinename,
    a: item.duration,
    targetLine: matchedMachine ? parseFloat(matchedMachine.target) || 0 : 0,
  };
});
// console.log("=============result2 ope per sult one 1111=======",result2);
// const match = result2.find(machine =>
//   filteredMachines.some(fm => fm.machinename === machine.machinename)
// );
// const matchedMachines = result2.filter(machine =>
//   filteredMachines.some(fm => fm.machinename === machine.machinename)
// );

// const totalTarget = matchedMachines.reduce((sum, m) => sum + (Number(m.target) || 0), 0);
// const totalProduce = matchedMachines.reduce((sum, m) => sum + (Number(m.produced) || 0), 0);

// const percentageope = totalTarget > 0
//   ? Math.round((totalProduce / totalTarget) * 100)
//   : 0;

// console.log('Total Target:', totalTarget);
// console.log('Total Produce:', totalProduce);
// console.log('Efficiency %:', percentageope);

// const opePersetange = percentageope;
// commit('setOpePer', opePersetange);
 // Step 1: Filter rawJson3 data by machines listed in Filtermachine array
const PerCycleTime1 = (result2 || []).filter(item =>
  Filtermachine.includes(item.machinename)
);

// Step 2: Get machines where isope === true
const filteredMachines2 = machinesrecord.filter(machine => machine.isope === true);

// Step 3: Filter PerCycleTime to only include those isope machines
const matchedCycleData2 = PerCycleTime1.filter(item =>
  filteredMachines2.some(machine => machine.machinename === item.machinename)
);

// Step 4: Sum stdcycletime and duration
let totalProduce = 0;
let totalTarget = 0;

matchedCycleData2.forEach(item => {
  totalProduce += parseFloat(item.produced) || 0;
  totalTarget += parseFloat(item.target) || 0;
});

// Step 5: Calculate percentage
const percentage2 = totalProduce === 0
  ? 0
  : (totalProduce / totalTarget) * 100;

// Step 6: Format and commit
const opePersetange = percentage2.toFixed(0) || 0;

// console.log("=========totalProduce==========>",totalProduce);
// console.log("=========totalTarget==========>",totalTarget);
// console.log("=========matchedCycleData2==========>",matchedCycleData2);
// console.log("=========opePersetange==========>",opePersetange);

// console.log("=============opePersetange sult one 1111=======",opePersetange);
commit('setOpePer', opePersetange);

          commit('setthisCycleTimeAnalysis',{convertedData})
          // console.log("=============rawJson3=======",PerCycleTime);
          commit('setCycleTimeTabel',PerCycleTime);
      } else {
        commit('setThisShiftSummary', null);
         commit('setThisShiftSummarynew', null);
         commit('setThisTargetActual', null);
          commit('setThisTargetActualc', null);
          commit('setCycleTimeTabel', null);
          commit('setthisCycleTimeAnalysis',null)
          commit('setOpePer', null);
          commit('setThisTargetProduceShift', null);
commit('setthisTargetproduceculu', null);
  commit('setTotalUtilizationCal',null)
  commit('setCycleTime', null);
          
          
      }
    },

    getPreviousShfitSummary: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      commit('setPreviousShiftSummary', null);
      const { activeSite } = rootState.user;
      const { previousDate, previousShift, shiftAvailabletime } = state;
      const date = parseInt(previousDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftoee',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: previousShift,
          },
        },
        { root: true },
      );
      if (data) {
        let { machines } = JSON.parse(data);
        const workingTime = shiftAvailabletime
          .find((s) => s.displayshift === previousShift)
          .availabletimeinms;
        machines = machines.map((m) => {
          const a = workingTime === 0 ? 0 : (m.runtime / workingTime) * 100;
          const p = m.target === 0 ? 0 : (m.produced / m.target) * 100;
          const q = m.produced === 0 ? 0 : ((m.produced - m.rejected) / m.produced) * 100;
          const oee = (a * p * q) / 10000;
          return {
            ...m,
            workingTime,
            a,
            p,
            q,
            oee,
          };
        });
        machines = sortArray(machines, 'machinename');
        const result = machines.reduce((acc, cur) => {
          acc.produced += cur.produced;
          acc.rejected += cur.rejected;
          acc.target += cur.target;
          acc.runtime += cur.runtime;
          acc.workingTime += cur.workingTime;
          return acc;
        }, {
          produced: 0,
          rejected: 0,
          target: 0,
          runtime: 0,
          workingTime: 0,
        });
        const a = result.workingTime === 0 ? 0 : (result.runtime / result.workingTime) * 100;
        const p = result.target === 0 ? 0 : (result.produced / result.target) * 100;
        // eslint-disable-next-line
        const q = result.produced === 0 ? 0 : ((result.produced - result.rejected) / result.produced) * 100;
        const oee = (a * p * q) / 10000;
        commit('setPreviousShiftSummary', {
          a,
          p,
          q,
          oee,
          machines,
        });
      } else {
        commit('setPreviousShiftSummary', null);
      }
    },

    getDowntimeByMachine: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate,thisStart,thisEnd, thisShift , Filtermachine } = state;
      // console.log("==Filtermachine==== thisShift ==========>",thisShift)
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'downtimebyshift',
          payload: {
            siteid: activeSite,
            start: parseInt(thisStart.replace(/-/g, '')),
            end: parseInt(thisEnd.replace(/-/g, '')),
            shiftVal: `{${thisShift}}`
          },
        },
        { root: true },
      );
      if (data) {
        //  console.log("=shiftdowntimebymachine=data==== data ==========>",data)
        let { chartOptions } = JSON.parse(data);
        if(Filtermachine !== undefined){
        chartOptions = filterChartOptionsByMachines(chartOptions, Filtermachine);
        }
        commit('setDowntimeByMachine', chartOptions);
      } else {
        commit('setDowntimeByMachine', null);
      }
    },

    getDowntimeByReason: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftdowntimebyreason',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setDowntimeByReason', chartOptions);
      } else {
        commit('setDowntimeByReason', null);
      }
    },

    getProductionByMachine: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftproductionbymachine',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setProductionByMachine', chartOptions);
      } else {
        commit('setProductionByMachine', null);
      }
    },

    getTargetByMachine: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shifttargetbymachine',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setTargetByMachine', chartOptions);
      } else {
        commit('setTargetByMachine', null);
      }
    },

    getRejectionByMachine: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftrejectionbymachine',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setRejectionByMachine', chartOptions);
      } else {
        commit('setRejectionByMachine', null);
      }
    },

    getRejectionByReason: async ({
      commit,
      dispatch,
      state,
      rootState,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftrejectionbyreason',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { chartOptions } = JSON.parse(data);
        commit('setRejectionByReason', chartOptions);
      } else {
        commit('setRejectionByReason', null);
      }
    },

    getShiftProduction: async ({
      commit,
      dispatch,
      state,
      rootState,
    }, loading = true) => {
      if (loading) {
        commit('setProductionLoading', true);
      }
      const { activeSite } = rootState.user;
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'shiftproduction',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: thisShift,
          },
        },
        { root: true },
      );
      if (data) {
        const { production } = JSON.parse(data);
        commit('setProductionList', production);
      } else {
        commit('setProductionList', []);
      }
      if (loading) {
        commit('setProductionLoading', false);
      }
    },

    getShiftDowntime: async ({ commit, dispatch, state }) => {
      commit('setDowntimeLoading', true);
      const { thisDate, thisShift } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'element/getRecordsWithCount',
        {
          elementName: 'downtime',
          query: `?query=date==${date}%26%26shiftName=="${thisShift}"`,
        },
        { root: true },
      );
      if (data && data.results) {
        commit('setDowntimeList', data.results);
      } else {
        commit('setDowntimeList', []);
      }
      commit('setDowntimeLoading', false);
    },

    updateDowntimeReason: async ({ dispatch, commit, state }, { id, payload }) => {
      const updated = await dispatch(
        'element/updateRecordById',
        {
          elementName: 'downtime',
          id,
          payload,
        },
        { root: true },
      );
      let { downtimeList } = state;
      if (updated) {
        downtimeList = downtimeList.map((dt) => {
          // eslint-disable-next-line
          if (dt._id === id) {
            return {
              ...dt,
              ...payload,
            };
          }
          return dt;
        });
        commit('setDowntimeList', downtimeList);
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'DOWNTIME_UPDATE',
        }, {
          root: true,
        });
      } else {
        commit('setDowntimeList', downtimeList);
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'DOWNTIME_UPDATE',
        }, {
          root: true,
        });
      }
    },

    fetchHourlyProduction: async ({ dispatch, state, rootState }, {
      part,
      shift,
      planId,
      machinename,
    }) => {
      const { activeSite } = rootState.user;
      const { thisDate } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const data = await dispatch(
        'report/executeReport',
        {
          reportName: 'hourlyproductionlog',
          payload: {
            siteid: activeSite,
            dateVal: date,
            shiftVal: shift,
            planVal: planId,
            partVal: part,
            machineVal: machinename,
          },
        },
        { root: true },
      );
      if (data) {
        const { production } = JSON.parse(data);
        const computedProduction = await Promise.all(production.map(async (prod) => {
          let rejections = await dispatch('fetchRejections', {
            planId,
            part,
            date,
            hour: prod.hour,
            machinename,
          });
          rejections = rejections.map((rej) => ({
            ...rej,
            edit: false,
          }));
          const rejected = rejections.reduce((a, b) => a + (b.quantity || 0), 0);
          return {
            ...prod,
            rejected,
            accepted: parseInt(prod.produced, 10) - rejected,
            rejections,
            newRejection: {
              qty: '',
              reason: '',
              remark: '',
            },
          };
        }));
        return computedProduction;
      }
      return false;
    },

    fetchRejections: async ({ dispatch }, {
      planId,
      part,
      date,
      hour,
      machinename,
    }) => {
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'rejection',
          query: `?query=planid=="${planId}"%26%26partname=="${encodeURIComponent(part)}"%26%26machinename=="${encodeURIComponent(machinename)}"%26%26date==${date}%26%26hour==${hour}`,
        },
        { root: true },
      );
      return records;
    },

    addRejection: async ({ dispatch }, payload) => {
      const record = await dispatch(
        'element/postRecord',
        {
          elementName: 'rejection',
          payload,
        },
        { root: true },
      );
      // eslint-disable-next-line
      return record && record.id;
    },

    updateOperator: async ({
      dispatch,
      commit,
      state,
    }, { payload, shift, machine }) => {
      const { thisDate } = state;
      const date = parseInt(thisDate.replace(/-/g, ''), 10);
      const updated = await dispatch(
        'element/upsertRecordByQuery',
        {
          elementName: 'operatorlog',
          record: payload,
          query: `?query=date==${date}%26%26shiftName=="${shift}"%26%26machinename=="${machine}"`,
        },
        { root: true },
      );
      if (updated) {
        let { productionList } = state;
        productionList = productionList.map((prod) => {
          if (prod.shift === shift && prod.machinename === machine) {
            return {
              ...prod,
              operatorcode: payload.operatorcode,
              operatorname: payload.operatorname,
            };
          }
          return prod;
        });
        commit('setProductionList', productionList);
        commit('helper/setAlert', {
          show: true,
          type: 'success',
          message: 'OPERATOR_UPDATE',
        }, {
          root: true,
        });
      } else {
        commit('helper/setAlert', {
          show: true,
          type: 'error',
          message: 'OPERATOR_UPDATE',
        }, {
          root: true,
        });
      }
    },
  },
  getters: {
    shiftList: ({ shifts }) => {
      let shiftList = [];
      if (shifts && shifts.length) {
        const allShifts = shifts.filter((rec) => rec.type === 'shift');
        shiftList = [...new Set(allShifts.map((item) => item.name))];
      }
      return shiftList;
    },

    getShiftStart: ({ shifts, thisDate }) => (shiftName) => {
      const currentShift = shifts
        .sort((a, b) => a.sortindex - b.sortindex)
        .find((s) => s.shift === shiftName);
      const [hr, min] = currentShift.starttime.split(':');
      const [year, month, day] = thisDate.split('-');
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    getHourStart: (
      { thisDate },
    ) => (displayHour) => {
      const [start] = displayHour.split('-');
      const [hr, min] = start.split(':');
      const [year, month, day] = thisDate.split('-');
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },

    production: ({ productionList, machinesrecord }) => {
      let production = null;
      let sequenceWiseProductionData = null;
      if (productionList && productionList.length) {
        production = productionList.reduce((result, currentValue) => {
          const {
            machinename,
            operatorname,
            operatorcode,
          } = currentValue;
          if (!result[machinename]) {
            // eslint-disable-next-line
            result[machinename] = {
              operatorcode: operatorcode === '-' ? null : operatorcode,
              operatorname: operatorname === '-' ? null : operatorname,
              production: [],
            };
          }
          // eslint-disable-next-line
          result[machinename].production = [
            ...result[machinename].production,
            currentValue,
          ];
          return result;
        }, {});
      }
      if (!production || !Object.keys(production).length) {
        production = null;
      }
      if (production !== null && machinesrecord && machinesrecord.length) {
        const sequenceProduction = [];
        // eslint-disable-next-line no-plusplus
        for (let index = 0; index < Object.keys(production).length; index++) {
          const obj = Object.keys(production)[index];
          const findMachine = machinesrecord.find((ele) => ele.machinename === obj);
          if (findMachine) {
            const sequence = findMachine.sequence && findMachine.sequence > 0
              ? findMachine.sequence - 1
              : findMachine.sequence;
            sequenceProduction.push({ [sequence]: obj });
          }
        }
        if (sequenceProduction && sequenceProduction.length) {
          sequenceProduction.sort((a, b) => {
            const keyA = Object.keys(a)[0];
            const keyB = Object.keys(b)[0];
            return keyA - keyB;
          });
          const data = [];
          // eslint-disable-next-line no-plusplus
          for (let index = 0; index < sequenceProduction.length; index++) {
            const obj = sequenceProduction[index];
            const productionData = Object.keys(production).findIndex((ele) => ele
            === Object.values(obj)[0]);
            data.push({ [Object.values(obj)[0]]: Object.values(production)[productionData] });
          }
          sequenceWiseProductionData = Object.assign({}, ...data);
        }
      }
      if (!sequenceWiseProductionData || !Object.keys(sequenceWiseProductionData).length) {
        sequenceWiseProductionData = null;
      }
      return sequenceWiseProductionData;
    },

    downtime: ({ downtimeList, machinesrecord }) => {
      let downtime = null;
      let sequenceWiseDowntimeData = null;
      if (downtimeList && downtimeList.length) {
        downtime = downtimeList
          .reduce((result, currentValue) => {
            const key = currentValue.machinename;
            if (!result[key]) {
              // eslint-disable-next-line
              result[key] = {};
              // eslint-disable-next-line
              result[key].values = [];
            }
            // eslint-disable-next-line
            result[key].values = [
              ...result[key].values,
              currentValue,
            ];
            return result;
          }, {});
      }
      if (!downtime || !Object.keys(downtime).length) {
        downtime = null;
      }
      if (downtime !== null && machinesrecord && machinesrecord.length) {
        const sequenceDowntime = [];
        // eslint-disable-next-line no-plusplus
        for (let index = 0; index < Object.keys(downtime).length; index++) {
          const obj = Object.keys(downtime)[index];
          const findMachine = machinesrecord.find((ele) => ele.machinename === obj);
          if (findMachine) {
            const sequence = findMachine.sequence && findMachine.sequence > 0
              ? findMachine.sequence - 1
              : findMachine.sequence;
            sequenceDowntime.push({ [sequence]: obj });
          }
        }
        if (sequenceDowntime && sequenceDowntime.length) {
          sequenceDowntime.sort((a, b) => {
            const keyA = Object.keys(a)[0];
            const keyB = Object.keys(b)[0];
            return keyA - keyB;
          });
          const data = [];
          // eslint-disable-next-line no-plusplus
          for (let index = 0; index < sequenceDowntime.length; index++) {
            const obj = sequenceDowntime[index];
            const downtimeData = Object.keys(downtime).findIndex((ele) => ele
            === Object.values(obj)[0]);
            data.push({ [Object.values(obj)[0]]: Object.values(downtime)[downtimeData] });
          }
          sequenceWiseDowntimeData = Object.assign({}, ...data);
        }
      }
      if (!sequenceWiseDowntimeData || !Object.keys(sequenceWiseDowntimeData).length) {
        sequenceWiseDowntimeData = null;
      }
      return sequenceWiseDowntimeData;
    },

    cellList: ({ machines }) => {
      let cells = [];
      if (machines) {
        cells = machines.map(({ machinecell }) => ({
          name: machinecell,
          value: machinecell,
        }));
      }
      return cells;
    },

    operationList: ({ machines }) => {
      let operations = [];
      if (machines) {
        operations = machines.map(({ machineoperation }) => ({
          name: machineoperation || '-',
          value: machineoperation || '-',
        }));
      }
      return operations;
    },

    filteredMachines: ({ machines }, _, __, rootGetters) => rootGetters['webApp/filteredRecords'](machines),
  },
});
