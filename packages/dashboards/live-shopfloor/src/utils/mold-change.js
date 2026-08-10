const toFiniteNumber = (value) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
};

const getProduction = (machine = {}) => (
  Array.isArray(machine.production) && machine.production.length
    ? machine.production[0]
    : null
);

export const getCurrentPlanId = (machine = {}) => (
  machine.planid
  || getProduction(machine)?.planid
  || ''
);

export const getActualQuantity = (machine = {}) => {
  const production = getProduction(machine);
  const candidates = [
    machine.qty,
    machine.producedqty,
    machine.actualquantity,
    production?.produced,
    production?.qty,
    production?.actualquantity,
  ];

  for (let i = 0; i < candidates.length; i += 1) {
    const value = toFiniteNumber(candidates[i]);
    if (value !== null) {
      return value;
    }
  }

  return null;
};

export const getPlannedQuantity = (machine = {}) => {
  const production = getProduction(machine);
  const candidates = [
    machine.plannedquantity,
    production?.plannedquantity,
    machine.targetQty,
  ];

  for (let i = 0; i < candidates.length; i += 1) {
    const value = toFiniteNumber(candidates[i]);
    if (value !== null) {
      return value;
    }
  }

  return null;
};

export const getCompletionPercentage = (machine = {}) => {
  const actualQuantity = getActualQuantity(machine);
  const plannedQuantity = getPlannedQuantity(machine);

  if (actualQuantity === null || plannedQuantity === null || plannedQuantity <= 0) {
    return null;
  }

  return (actualQuantity * 100) / plannedQuantity;
};

export const shouldFetchNextPlan = (machine = {}) => {
  const completionPercentage = getCompletionPercentage(machine);
  return completionPercentage !== null && completionPercentage > 90;
};

export const resolveMoldChange = (machine = {}, nextPlan = null) => {
  const completionPercentage = getCompletionPercentage(machine);
  const currentPlanId = getCurrentPlanId(machine);
  const nextPlanId = nextPlan?.planid || '';

  let moldChangeFound = false;
  if (completionPercentage === null || completionPercentage <= 90) {
    // console.log('Mold change evaluation', {
    //   machinename: machine.machinename || '',
    //   currentPlanId,
    //   nextPlanId,
    //   completionPercentage,
    //   moldChangeFound,
    // });
    return false;
  }

  if (!currentPlanId || !nextPlanId) {
    // console.log('Mold change evaluation', {
    //   machinename: machine.machinename || '',
    //   currentPlanId,
    //   nextPlanId,
    //   completionPercentage,
    //   moldChangeFound,
    // });
    return false;
  }

  moldChangeFound = currentPlanId !== nextPlanId;
  // console.log('Mold change evaluation', {
  //   machinename: machine.machinename || '',
  //   currentPlanId,
  //   nextPlanId,
  //   completionPercentage,
  //   moldChangeFound,
  // });

  // if (moldChangeFound) {
  //   console.log('Mold change found', {
  //     machinename: machine.machinename || '',
  //     currentPlanId,
  //     nextPlanId,
  //     completionPercentage,
  //   });
  // }

  return moldChangeFound;
};
