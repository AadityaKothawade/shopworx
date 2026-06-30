/* eslint-disable import/prefer-default-export, no-restricted-syntax, no-continue, max-len */

import {
  MYANMAR_BASE_CODES,
  MYANMAR_PERCENTAGE_CODES,
} from './chargeMaster';

function calculateBillingDays(billingPeriod = {}) {
  if (!billingPeriod.startDate || !billingPeriod.endDate) {
    return 30;
  }

  const startDate = new Date(billingPeriod.startDate);
  const endDate = new Date(billingPeriod.endDate);
  const days = Math.floor((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

  return Number.isFinite(days) && days > 0 ? days : 30;
}

function getRateValue(rate = {}) {
  return parseFloat(rate.rate) || 0;
}

function getCategoryCode(category = {}) {
  return category.category_code || category.categoryCode || category.code || '';
}

function isBaseChargeCategory(category = {}) {
  const value = category.is_base_charge ?? category.isBaseCharge;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true';
  }

  return value === true;
}

function getPercentageAppliesTo(category = {}) {
  const appliesTo = category.percentage_applies_to || category.percentageAppliesTo || [];
  if (Array.isArray(appliesTo)) {
    return appliesTo;
  }

  if (typeof appliesTo === 'string') {
    try {
      const parsed = JSON.parse(appliesTo);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return appliesTo.split(',').map((value) => value.trim()).filter(Boolean);
    }
  }

  return [];
}

function isDailyRate(rate = {}) {
  return rate.rate_type === 'DAILY' || rate.rateType === 'DAILY';
}

function isMyanmarBaseCharge(categoryCode = '') {
  return MYANMAR_BASE_CODES.includes(categoryCode);
}

function isMyanmarPercentageCharge(categoryCode = '') {
  return MYANMAR_PERCENTAGE_CODES.includes(categoryCode);
}

function calculateMyanmarBaseAmount({
  categoryCode,
  rate,
  totalConsumption,
  kvaDemand,
  billingPeriod,
}) {
  if (categoryCode === 'KWH_FIXED_CHARGE') {
    return totalConsumption * getRateValue(rate);
  }

  if (categoryCode === 'KVA_PER_UNIT_CHARGE' || categoryCode === 'KVA_DEMAND_CHARGE') {
    return kvaDemand * getRateValue(rate);
  }

  if (categoryCode === 'SERVICE_CHARGE') {
    return isDailyRate(rate)
      ? getRateValue(rate) * calculateBillingDays(billingPeriod)
      : getRateValue(rate);
  }

  return getRateValue(rate);
}

function getPercentageBaseAmount(category = {}, calculatedCharges = {}, subtotal = 0) {
  const appliesTo = getPercentageAppliesTo(category);
  if (!appliesTo.length) {
    return subtotal;
  }

  return appliesTo.reduce((sum, baseCategory) => sum + (parseFloat(calculatedCharges[baseCategory]) || 0), 0);
}

export function calculateMyanmarBill({
  consumptionData = {},
  kvaDemand = 0,
  categories = [],
  rates = {},
  ratesUsed = [],
  totalConsumption = 0,
} = {}) {
  const calculatedCharges = {};
  let subtotal = 0;

  const sortedCategories = [...categories].sort(
    (a, b) => (parseInt(a.calculation_order, 10) || 0) - (parseInt(b.calculation_order, 10) || 0),
  );

  for (const category of sortedCategories) {
    const categoryCode = getCategoryCode(category);
    if (!isBaseChargeCategory(category) || !isMyanmarBaseCharge(categoryCode)) continue;

    const rate = rates[categoryCode];
    if (!rate) continue;

    const amount = calculateMyanmarBaseAmount({
      categoryCode,
      rate,
      totalConsumption,
      kvaDemand,
      billingPeriod: consumptionData.billingPeriod,
    });

    calculatedCharges[categoryCode] = Number.isFinite(amount) ? amount : 0;
    subtotal += calculatedCharges[categoryCode];
  }

  for (const category of sortedCategories) {
    const categoryCode = getCategoryCode(category);
    if (isBaseChargeCategory(category) || !isMyanmarPercentageCharge(categoryCode)) continue;

    const rate = rates[categoryCode];
    if (!rate) continue;

    const percentageBaseAmount = getPercentageBaseAmount(category, calculatedCharges, subtotal);
    const amount = (percentageBaseAmount * getRateValue(rate)) / 100;

    calculatedCharges[categoryCode] = Number.isFinite(amount) ? amount : 0;
  }

  calculatedCharges.totalCalculated = Object.values(calculatedCharges).reduce((sum, amount) => sum + (parseFloat(amount) || 0), 0);

  return {
    calculatedCharges,
    ratesUsed,
    subtotal,
    calculationMode: 'MYANMAR',
  };
}
