import { set } from '@shopworx/services/util/store.helper';
// import { sortArray } from '@shopworx/services/util/sort.service';
import HourService from '@shopworx/services/api/hour.service';

export default ({
  namespaced: true,
  state: {
    loading: false,
    lines: [],
    currentTime: null,
    currentShift: null,
    currentHour: null,
    displayHour: null,
    currentDate: null,
    selectedLine: null,
    shifts: [],
    inProgressPlan: null,
    productionStatus: {
      partname: '-',
      model: '-',
      planned: '-',
      actual: '-',
      takttime: '-',
    },
    productionDetails: {
      partdetails: [],
      todayqty: '-',
      mtdqty: '-',
    },
    inProgressDT: [],
    dtSummary: [],
    machineData: [],
    lineOEE: {
      a: 0,
      p: 0,
      q: 0,
      oee: 0,
    },
    lineSummary: {
      a: {
        percentage: 0,
        runtime: 0,
        workingTime: 0,
      },
      p: {
        percentage: 0,
        eff: 0,
        remaining: 0,
      },
      q: {
        percentage: 0,
        accepted: 0,
        rejected: 0,
      },
    },
  },
  mutations: {
    setLoading: set('loading'),
    setLines: set('lines'),
    setSelectedLine: set('selectedLine'),
    setCurrentTime: set('currentTime'),
    setCurrentShift: set('currentShift'),
    setCurrentHour: set('currentHour'),
    setDisplayHour: set('displayHour'),
    setCurrentDate: set('currentDate'),
    setShifts: set('shifts'),
    setInProgressPlan: set('inProgressPlan'),
    setProductionStatus: set('productionStatus'),
    setProductionDetails: set('productionDetails'),
    setInProgressDT: set('inProgressDT'),
    setDTSummary: set('dtSummary'),
    setMachineData: set('machineData'),
    setLineOEE: set('lineOEE'),
    setLineSummary: set('lineSummary'),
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
    getMachines: async ({ commit, dispatch }) => {
      const records = await dispatch(
        'element/getRecords',
        { elementName: 'machine' },
        { root: true },
      );
      if (records && records.length) {
        let lines = records.map((s) => s.linename);
        lines = [...new Set(lines)];
        commit('setLines', lines);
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

    getBusinessTime: async ({ commit, dispatch }) => {
      const serverTime = await dispatch('getServerTime');
      if (serverTime) {
        const data = await dispatch(
          'calendar/getBusinessTime',
          serverTime,
          { root: true },
        );
        if (data) {
          commit('setCurrentShift', data.shiftName);
          commit('setCurrentHour', data.hour);
          commit('setDisplayHour', data.displayHour);
          commit('setCurrentDate', +data.date);
          return true;
        }
      }
      return false;
    },

    getAvailableTime: async ({ state, getters }) => {
      const { currentTime } = state;
      const now = currentTime;
      const { shiftStartTime } = getters;
      const { data } = await HourService.getNonWorkingTime(shiftStartTime, now);
      if (data) {
        return now - shiftStartTime - data.results;
      }
      return now - shiftStartTime;
    },

    fetchInProgressPlan: async ({ commit, dispatch }, lineName) => {
      commit('setInProgressPlan', null);
      const records = await dispatch(
        'element/getRecords',
        {
          elementName: 'planning',
          // TODO - pass linename
          query: `?query=linename=="${lineName}"%26%26status=="inProgress"`,
        },
        { root: true },
      );
      if (records && records.length) {
        commit('setInProgressPlan', records[0]);
      }
      dispatch('getReportData', lineName);
    },

    getReportData: async ({
      state, dispatch, rootState,
    }, lineName) => {
      const {
        currentDate,
        currentShift,
        inProgressPlan,
      } = state;
      let planID = '-';
      if (inProgressPlan) {
        planID = inProgressPlan.planid;
      }
      let monthStart = `${currentDate}`;
      monthStart = monthStart.split('');
      monthStart[monthStart.length - 2] = '0';
      monthStart[monthStart.length - 1] = '1';
      monthStart = +(monthStart.join(''));
      const { activeSite } = rootState.user;
      // TODO - pass linename
      const payload = {
        siteid: activeSite,
        dateVal: currentDate, // 20221110 ,
        shiftVal: currentShift,
        planFilter: planID,
        monthStart,
        lineFilter: lineName,
      };
      let data = await dispatch(
        'report/executeReport',
        {
          reportName: 'assemblydashboard',
          payload,
        },
        { root: true },
      );
      if (data) {
        data = JSON.parse(data);
        dispatch('setProductionStatus', data.productionstatus);
        dispatch('setProductionDetails', data.productiondetails);
        dispatch('setInProgressDT', data.inprogressdowntime);
        dispatch('setDTSummary', data.downtimesummary);
        dispatch('setMachineData', data.machinedata);
        dispatch('setLineOEE', data.lineoee);
        // const workingTime = await dispatch('getAvailableTime');
        // const mappedMachines = machines.map((m) => {
        //   const machinePayload = {
        //     planid: '',
        //     updatedAt: m.updatedAt || currentTime,
        //   };
        //   if (m.production.length) {
        //     const { planid } = m.production[0];
        //     machinePayload.planid = planid;
        //   }
        //   const machineStats = computeMachineStats({ ...m, ...machinePayload, workingTime });
        //   return machineStats;
        // });
        // commit('setMachines', sortArray(mappedMachines, 'machinename'));
      }
    },
    setProductionStatus: ({ state, commit }, planStatus) => {
      const { inProgressPlan } = state;
      let productionStatus = {
        partname: '-',
        model: '-',
        planned: '-',
        actual: '-',
        takttime: '-',
      };
      if (planStatus && planStatus.length) {
        let planned = '-';
        let takttime = '-';
        if (inProgressPlan) {
          planned = inProgressPlan.plannedquantity;
          const machineCount = inProgressPlan.machinedetails.length;
          /* eslint-disable no-param-reassign */
          const sumCT = inProgressPlan.machinedetails.reduce((acc, cur) => {
            acc += +cur.stdcycletime;
            return acc;
          }, 0);
          /* eslint-disable no-param-reassign */
          takttime = (sumCT / machineCount).toFixed(2);
        }
        productionStatus = {
          partname: planStatus[0].partname,
          model: planStatus[0].model,
          actual: planStatus[0].actual,
          planned,
          takttime,
        };
      }
      commit('setProductionStatus', productionStatus);
    },
    setProductionDetails: ({ commit }, prodDetails) => {
      let productionDetails = {
        partdetails: [],
        todayqty: '-',
        mtdqty: '-',
      };
      if (prodDetails) {
        const { partdetails, todayqty, mtdqty } = prodDetails;
        productionDetails = {
          partdetails,
          todayqty,
          mtdqty,
        };
      }
      commit('setProductionDetails', productionDetails);
    },
    setInProgressDT: ({ commit }, inProgDT) => {
      const inProgressDT = [];
      if (inProgDT && inProgDT.length) {
        inProgDT.forEach((dt) => {
          inProgressDT.push({
            machinename: dt.machinename,
            reason: dt.reasonname,
            dtstart: new Date(dt.downtimestart).toLocaleString('en-GB', { hour12: false }),
          });
        });
      }
      commit('setInProgressDT', inProgressDT);
    },
    setDTSummary: ({ commit }, dtSummary) => {
      const downtimeSummary = [];
      if (dtSummary && dtSummary.length) {
        dtSummary.forEach((dt) => {
          downtimeSummary.push({
            name: dt.reasonname,
            y: dt.ratio,
          });
        });
      }
      commit('setDTSummary', downtimeSummary);
    },
    setMachineData: ({ state, commit }, macData) => {
      const { inProgressPlan } = state;
      const machineData = [];
      if (macData && macData.length) {
        let plannedquantity = '-';
        if (inProgressPlan) {
          plannedquantity = inProgressPlan.plannedquantity;
        }
        macData.forEach((mac) => {
          machineData.push({
            machinename: mac.machinename,
            partname: mac.partname || '-',
            model: mac.model || '-',
            ctavg: mac.ctavg || '-',
            actm: mac.actm || '-',
            actual: mac.qty || '-',
            plannedquantity,
          });
        });
      }
      commit('setMachineData', machineData);
    },
    setLineOEE: async ({ commit, dispatch }, lineData) => {
      let lineOEE = {};
      let lineSummary = {
        a: {
          percentage: 0,
          runtime: 0,
          workingTime: 0,
        },
        p: {
          percentage: 0,
          eff: 0,
          remaining: 0,
        },
        q: {
          percentage: 0,
          accepted: 0,
          rejected: 0,
        },
      };
      if (lineData && lineData.length) {
        const workingTime = await dispatch('getAvailableTime');
        const result = lineData.reduce((acc, cur) => {
          acc.actual += cur.actual;
          acc.rejected += cur.rejected;
          acc.target += cur.target;
          acc.runtime += cur.runtime;
          acc.workingTime += workingTime;
          return acc;
        }, {
          actual: 0,
          rejected: 0,
          target: 0,
          runtime: 0,
          workingTime: 0,
        });
        let a = 0;
        let p = 0;
        let q = 0;
        if (result.workingTime !== 0) {
          a = (result.runtime / result.workingTime) * 100;
        }
        if (result.target !== 0) {
          p = (result.actual / result.target) * 100;
        }
        if (result.actual !== 0) {
          q = ((result.actual - result.rejected) / result.actual) * 100;
        }
        const oee = (a * p * q) / 10000;
        lineSummary = {
          a: {
            percentage: +a.toFixed(2),
            runtime: +(result.runtime / 60000).toFixed(2),
            downTime: +((result.workingTime - result.runtime) / 60000).toFixed(2),
          },
          p: {
            percentage: +p.toFixed(2),
            eff: +p.toFixed(2),
            remaining: +(100 - p).toFixed(2),
          },
          q: {
            percentage: +q.toFixed(2),
            accepted: (result.actual - result.rejected),
            rejected: result.rejected,
          },
        };
        lineOEE = {
          a: +a.toFixed(2),
          p: +p.toFixed(2),
          q: +q.toFixed(2),
          oee: +oee.toFixed(2),
        };
      }
      commit('setLineOEE', lineOEE);
      commit('setLineSummary', lineSummary);
    },
  },
  getters: {
    shiftStartTime: ({ shifts, currentShift, currentDate }) => {
      const shift = shifts.find((s) => s.shift === currentShift);
      const [hr, min] = shift.starttime.split(':');
      const date = currentDate.toString();
      const year = date.substring(0, 4);
      const month = date.substring(6, 4);
      const day = date.substring(8, 6);
      return new Date(year, month - 1, day, parseInt(hr, 10), parseInt(min, 10), 0).getTime();
    },
  },
});
