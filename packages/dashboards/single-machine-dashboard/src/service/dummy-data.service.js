import moment from 'moment';
import dummyData from './data.json';

const getDashboard = (config) => (config && config.dashboard ? config.dashboard : {});

const asArray = (value) => (Array.isArray(value) ? value : []);

const getShiftTime = (timestamp, fallback) => (
  timestamp ? moment(timestamp).format('HH:mm:ss') : fallback
);

const getDummyTimestamps = () => asArray(dummyData.machines)
  .map((machine) => machine.updatedAt)
  .concat(asArray(dummyData.asm).map((event) => event.updatedAtTimestamp || event.updatedAt))
  .concat(asArray(dummyData.downtime).map((event) => event.timestamp))
  .filter((timestamp) => Number.isFinite(Number(timestamp)))
  .map((timestamp) => Number(timestamp));

export const isDummyDataEnabled = (config) => !!getDashboard(config).dummyData;

export const getDummyCurrentTime = () => Math.max(...getDummyTimestamps(), Date.now());

export const getDummyBusinessTime = (serverTime = Date.now()) => {
  const activeShift = asArray(dummyData.shifts).find((shift) => (
    Number(shift.startTime) <= serverTime
    && Number(shift.endTime) > serverTime
  ));

  if (activeShift) {
    return {
      shiftName: activeShift.shift,
      date: activeShift.date || Number(moment(serverTime).format('YYYYMMDD')),
    };
  }

  const serverMoment = moment(serverTime);
  const hour = serverMoment.hour();
  let shiftName = 'C';

  if (hour >= 6 && hour < 14) {
    shiftName = 'A';
  } else if (hour >= 14 && hour < 22) {
    shiftName = 'B';
  }

  const businessDate = hour < 6
    ? serverMoment.clone().subtract(1, 'day')
    : serverMoment;

  return {
    shiftName,
    date: Number(businessDate.format('YYYYMMDD')),
  };
};

export const getDummyAvailableTime = (shiftStartTimestamp, now = Date.now()) => (
  Math.max(now - shiftStartTimestamp, 0)
);

export const getDummyShifts = () => [
  ...asArray(dummyData.shifts).map((shift, index) => ({
    ...shift,
    shiftname: shift.shiftname || shift.shift,
    shiftdescription: shift.shiftdescription || shift.shift,
    starttime: shift.starttime || getShiftTime(shift.startTime, '06:00:00'),
    endtime: shift.endtime || getShiftTime(shift.endTime, '14:00:00'),
    sortindex: shift.sortindex || index + 1,
  })),
];

export const getDummyMachineStatusRecords = () => asArray(dummyData.machineStatus);

export const getDummyShiftLiveShopfloorMachines = () => asArray(dummyData.machines);

export const getDummyMachineMasterRecords = () => getDummyShiftLiveShopfloorMachines();

export const getDummyPlanningRecords = ({
  machineName = 'LINE-01-out',
  planid = null,
} = {}) => {
  const plans = asArray(dummyData.planning).map((plan) => ({
    ...plan,
    status: plan.status === 'scheduled' ? 'notStarted' : plan.status,
  }));

  return plans.filter((plan) => (
    (!machineName || plan.machinename === machineName)
    && (!planid || plan.planid === planid)
  ));
};

export const getDummyCycleTimeRecords = (tag = 'cycletimeinms') => (
  asArray(dummyData.cycleTime).map((record) => ({
    ...record,
    createdTimestamp: record.createdTimestamp || record.timestamp,
    cycletimeinms: record.cycletimeinms || record.cycleTimeInMs,
    [tag]: record[tag] || record.cycletimeinms || record.cycleTimeInMs,
  }))
);

export const getDummyDowntimeRecords = (shiftStartTimestamp) => {
  const currentDate = Number(moment(shiftStartTimestamp || Date.now()).format('YYYYMMDD'));

  return asArray(dummyData.downtime).map((record) => ({
    ...record,
    date: record.date || currentDate,
    department: record.department || record.category || record.reason || 'No Reason',
    downtimestart: record.downtimestart || record.startTime,
    downtimeend: record.downtimeend || record.endTime,
    status: record.status || (record.isOpen ? 'inProgress' : 'complete'),
  }));
};

export const getDummyDowntimeParetoRecords = () => [
  ...getDummyDowntimeRecords().reduce((records, item) => {
    const department = item.department || 'No Reason';
    const current = records.find((record) => record.department === department);
    const duration = Number(item.duration || 0) / 3600000;

    if (current) {
      current.duration += duration;
      return records;
    }

    return records.concat({ department, duration });
  }, []),
];

export const getDummyScrapRecords = (currentDate = null) => {
  const date = currentDate
    ? moment(currentDate.toString(), 'YYYYMMDD').format('D-M-YYYY')
    : moment().format('D-M-YYYY');

  return asArray(dummyData.scrap).map((record) => ({
    ...record,
    date: record.date || date,
    reasonname: record.reasonname || record.reason,
    rejected: record.rejected || record.quantity || 0,
  }));
};

export const getDummyAsmEvent = (state = {}) => {
  const machine = state.machinedata || getDummyShiftLiveShopfloorMachines()[0];
  const production = state.productionStatus?.productionstatus || machine?.production?.[0] || {};
  const asmEvent = asArray(dummyData.asm).find((event) => (
    event.machinename === production.machinename
    || event.machinename === machine?.machinename
  )) || asArray(dummyData.asm)[0] || {};
  const machinename = production.machinename || machine.machinename || 'LINE-01-out';
  const produced = Number(production.actualquantity || production.produced || 0) + 120;
  const planWiseActual = Number(production.planWiseActual || 0) + 120;

  return {
    ...asmEvent,
    elementName: 'cycletime',
    machinename: asmEvent.machinename || machinename,
    shift: state.currentShift,
    date: state.currentDate,
    asmEventType: asmEvent.asmEventType || 'shift',
    type: asmEvent.type || 'shift',
    planid: asmEvent.planid || production.planid,
    partname: asmEvent.partname || production.partname,
    qty: asmEvent.qty || produced,
    produced: asmEvent.produced || produced,
    planWiseActual: asmEvent.planWiseActual || planWiseActual,
    rqty: asmEvent.rqty || production.rejectedqty || production.rejected || 0,
    runtime: asmEvent.runtime || Number(machine.runtime || 0) + 60000,
    performance: asmEvent.performance || production.performance || machine.performance || 88,
    quality: asmEvent.quality || production.quality || machine.quality || 96,
    sctm: asmEvent.sctm || production.cycletimeinms || 4200,
    activecavity: asmEvent.activecavity || production.activecavity || 24,
    cavity: asmEvent.cavity || production.cavityTotal || 24,
    netweight: asmEvent.netweight || production.netweight || 2.6,
    remainingDuration: asmEvent.remainingDuration
      || Math.max(Number(production.remainingDuration || 2520000) - 600000, 0),
    updatedAt: Date.now(),
    updatedAtTimestamp: Date.now(),
  };
};
