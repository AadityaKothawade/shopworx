import appConfig from '../config/appConfig';
import { TIME_OF_USE_LEGACY_CODES } from './chargeMaster';

function getCurrencyDecimalPlaces() {
  const decimalPlaces = parseInt(appConfig.getCurrencyDecimalPlaces(), 10);
  return Number.isNaN(decimalPlaces) ? 2 : decimalPlaces;
}

function roundCurrencyValue(value) {
  const numericValue = parseFloat(value);
  if (Number.isNaN(numericValue)) {
    return 0;
  }

  return Number(numericValue.toFixed(getCurrencyDecimalPlaces()));
}

export function getTimeOfUseSubtotalBasis(billData = {}) {
  const explicitSubtotal = parseFloat(billData?.subtotal);
  if (!Number.isNaN(explicitSubtotal) && explicitSubtotal > 0) {
    return explicitSubtotal;
  }

  const grossCalculated = parseFloat(
    billData?.calculatedCharges?.[TIME_OF_USE_LEGACY_CODES.GROSS_CALCULATED],
  );
  if (!Number.isNaN(grossCalculated) && grossCalculated > 0) {
    return grossCalculated;
  }

  const totalCalculated = parseFloat(billData?.calculatedCharges?.totalCalculated);
  if (!Number.isNaN(totalCalculated) && totalCalculated > 0) {
    return totalCalculated;
  }

  return 0;
}

export function getTimeOfUseCalculatedUnits(billData = {}) {
  const explicitUnits = parseFloat(
    billData?.calculatedCharges?.[TIME_OF_USE_LEGACY_CODES.TOTAL_UNITS]
    ?? billData?.consumptionData?.totalConsumption
    ?? billData?.consumptionData?.total_consumption
    ?? billData?.actualKwhFromBill,
  );

  if (!Number.isNaN(explicitUnits) && explicitUnits > 0) {
    return explicitUnits;
  }

  return 0;
}

export function calculateTimeOfUseBillingRate(billData = {}) {
  const subtotal = getTimeOfUseSubtotalBasis(billData);
  const units = getTimeOfUseCalculatedUnits(billData);

  if (subtotal <= 0 || units <= 0) {
    return 0;
  }

  return roundCurrencyValue(subtotal / units);
}

export function calculateTimeOfUseTotalCalculated(billData = {}) {
  const units = getTimeOfUseCalculatedUnits(billData);
  const rate = calculateTimeOfUseBillingRate(billData);

  if (units <= 0 || rate <= 0) {
    return 0;
  }

  return roundCurrencyValue(units * rate);
}

function createInlineRate(id, costCategory, rate, effectiveFrom, effectiveTo, description = '') {
  return {
    id,
    costCategory,
    rate,
    rateType: 'FIXED',
    effectiveFrom,
    effectiveTo,
    createdBy: 'system',
    createdAt: new Date(),
    isActive: true,
    description,
  };
}

export function calculateTimeOfUseBill(consumptionData = {}, kvaDemand = 0, tariffData = {}) {
  const unitLines = tariffData.unitLines || consumptionData.touBreakdown || {};
  const demandLines = tariffData.demandLines || consumptionData.demandBreakdown || {};
  const oilSurchargeRate = parseFloat(tariffData.oilSurchargeRate) || 0;
  const serviceCharge = parseFloat(tariffData.serviceCharge) || 0;
  const periodStart = consumptionData.billingPeriod?.startDate || new Date();
  const periodEnd = consumptionData.billingPeriod?.endDate || new Date();

  const calculatedCharges = {};
  const ratesUsed = [];
  const lineLabels = {
    onPeak: 'On Peak',
    offPeak: 'Off Peak',
    sunday: 'Saturday/Sunday',
    misc: 'Misc Units',
  };
  const unitCategoryMap = {
    onPeak: 'ON_PEAK_UNIT_CHARGE',
    offPeak: 'OFF_PEAK_UNIT_CHARGE',
    sunday: 'SUNDAY_UNIT_CHARGE',
    misc: 'MISC_UNIT_CHARGE',
  };
  const demandCategoryMap = {
    onPeak: 'ON_PEAK_DEMAND_CHARGE',
    offPeak: 'OFF_PEAK_DEMAND_CHARGE',
    sunday: 'SUNDAY_DEMAND_CHARGE',
  };
  const fallbackUnitCategoryMap = {
    onPeak: TIME_OF_USE_LEGACY_CODES.ON_PEAK_UNIT_CHARGE,
    offPeak: TIME_OF_USE_LEGACY_CODES.OFF_PEAK_UNIT_CHARGE,
    sunday: TIME_OF_USE_LEGACY_CODES.SUNDAY_UNIT_CHARGE,
    misc: TIME_OF_USE_LEGACY_CODES.MISC_UNIT_CHARGE,
  };
  const fallbackDemandCategoryMap = {
    onPeak: TIME_OF_USE_LEGACY_CODES.ON_PEAK_DEMAND_CHARGE,
    offPeak: TIME_OF_USE_LEGACY_CODES.OFF_PEAK_DEMAND_CHARGE,
    sunday: TIME_OF_USE_LEGACY_CODES.SUNDAY_DEMAND_CHARGE,
  };

  const unitResult = Object.entries(unitLines).reduce((result, [key, line]) => {
    const units = parseFloat(line?.units) || 0;
    const rate = parseFloat(line?.rate) || 0;
    const amount = units * rate;
    const category = line?.categoryCode
      || unitCategoryMap[key]
      || fallbackUnitCategoryMap[key]
      || `${String(key).toUpperCase()}_UNIT_CHARGE`;

    return {
      totalUnitCharges: result.totalUnitCharges + amount,
      totalUnits: result.totalUnits + units,
      charges: {
        ...result.charges,
        [category]: amount,
      },
      rates: [
        ...result.rates,
        createInlineRate(
          `time-of-use-unit-${key}`,
          category,
          rate,
          periodStart,
          periodEnd,
          `${lineLabels[key] || key} unit charge`,
        ),
      ],
    };
  }, {
    totalUnitCharges: 0,
    totalUnits: 0,
    charges: {},
    rates: [],
  });

  Object.assign(calculatedCharges, unitResult.charges);
  ratesUsed.push(...unitResult.rates);

  calculatedCharges[TIME_OF_USE_LEGACY_CODES.TOTAL_UNIT_CHARGES] = (
    unitResult.totalUnitCharges
  );

  const demandResult = Object.entries(demandLines).reduce((result, [key, line]) => {
    const kw = parseFloat(line?.kw) || 0;
    const rate = parseFloat(line?.rate) || 0;
    const amount = kw * rate;
    const category = line?.categoryCode
      || demandCategoryMap[key]
      || fallbackDemandCategoryMap[key]
      || `${String(key).toUpperCase()}_DEMAND_CHARGE`;

    return {
      totalDemandCharges: result.totalDemandCharges + amount,
      charges: {
        ...result.charges,
        [category]: amount,
      },
      rates: [
        ...result.rates,
        createInlineRate(
          `time-of-use-demand-${key}`,
          category,
          rate,
          periodStart,
          periodEnd,
          `${lineLabels[key] || key} demand charge`,
        ),
      ],
    };
  }, {
    totalDemandCharges: 0,
    charges: {},
    rates: [],
  });

  Object.assign(calculatedCharges, demandResult.charges);
  ratesUsed.push(...demandResult.rates);

  calculatedCharges[TIME_OF_USE_LEGACY_CODES.TOTAL_DEMAND_CHARGES] = (
    demandResult.totalDemandCharges
  );
  calculatedCharges[TIME_OF_USE_LEGACY_CODES.OIL_SURCHARGE] = (
    unitResult.totalUnits * oilSurchargeRate
  );
  calculatedCharges.SERVICE_CHARGE = serviceCharge;

  const grossCalculated = unitResult.totalUnitCharges
    + demandResult.totalDemandCharges
    + calculatedCharges[TIME_OF_USE_LEGACY_CODES.OIL_SURCHARGE]
    + serviceCharge;
  const unitCostForBilling = calculateTimeOfUseBillingRate({
    subtotal: grossCalculated,
    calculatedCharges: {
      [TIME_OF_USE_LEGACY_CODES.GROSS_CALCULATED]: grossCalculated,
      [TIME_OF_USE_LEGACY_CODES.TOTAL_UNITS]: unitResult.totalUnits,
    },
    consumptionData: {
      totalConsumption: unitResult.totalUnits,
    },
  });
  const billingAdjustedAmount = unitCostForBilling > 0
    ? unitResult.totalUnits * unitCostForBilling
    : grossCalculated;

  calculatedCharges[TIME_OF_USE_LEGACY_CODES.TOTAL_UNITS] = unitResult.totalUnits;
  calculatedCharges[TIME_OF_USE_LEGACY_CODES.GROSS_CALCULATED] = grossCalculated;
  calculatedCharges[TIME_OF_USE_LEGACY_CODES.BILLING_UNIT_COST] = unitCostForBilling;
  calculatedCharges.totalCalculated = billingAdjustedAmount;

  ratesUsed.push(createInlineRate(
    'time-of-use-oil-surcharge',
    TIME_OF_USE_LEGACY_CODES.OIL_SURCHARGE,
    oilSurchargeRate,
    periodStart,
    periodEnd,
    'Oil surcharge',
  ));

  if (unitCostForBilling > 0) {
    ratesUsed.push(createInlineRate(
      'time-of-use-billing-unit-cost',
      TIME_OF_USE_LEGACY_CODES.BILLING_UNIT_COST,
      unitCostForBilling,
      periodStart,
      periodEnd,
      'Billing unit cost',
    ));
  }

  return {
    calculatedCharges,
    ratesUsed,
    calculationMode: 'TIME_OF_USE',
    kvaDemand,
    subtotal: grossCalculated,
  };
}
