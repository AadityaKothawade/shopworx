export const CHARGE_FIELD_CONFIG = {
  KWH_FIXED_CHARGE: {
    label: 'kWh Fixed Charge',
    chargeType: 'unit',
    lineKey: 'kwhFixed',
    unit: 'kWh',
  },
  KVA_DEMAND_CHARGE: {
    label: 'Horse Power Charge / KVA Demand Charge',
    chargeType: 'demand',
    lineKey: 'kvaDemand',
    unit: 'kVA',
  },
  KVA_PER_UNIT_CHARGE: {
    label: 'Horse Power Charge / KVA Demand Charge',
    chargeType: 'demand',
    lineKey: 'kvaDemand',
    unit: 'kVA',
  },
  SERVICE_CHARGE: {
    label: 'Meter Service Charge',
    chargeType: 'fixed',
  },
  ADMINISTRATION_FEES: {
    label: 'Administration Fees',
    chargeType: 'percentage',
  },
  COMMERCIAL_TAX: {
    label: 'Commercial Tax',
    chargeType: 'percentage',
  },
  ON_PEAK_UNIT_CHARGE: {
    label: 'On Peak Unit Charge',
    chargeType: 'unit',
    lineKey: 'onPeak',
    unit: 'kWh',
    defaultRate: 4.1025,
  },
  THAILAND_ON_PEAK_UNIT_CHARGE: {
    label: 'On Peak Unit Charge',
    chargeType: 'unit',
    lineKey: 'onPeak',
    unit: 'kWh',
    defaultRate: 4.1025,
  },
  OFF_PEAK_UNIT_CHARGE: {
    label: 'Off Peak Unit Charge',
    chargeType: 'unit',
    lineKey: 'offPeak',
    unit: 'kWh',
    defaultRate: 2.5849,
  },
  THAILAND_OFF_PEAK_UNIT_CHARGE: {
    label: 'Off Peak Unit Charge',
    chargeType: 'unit',
    lineKey: 'offPeak',
    unit: 'kWh',
    defaultRate: 2.5849,
  },
  SUNDAY_UNIT_CHARGE: {
    label: 'Sunday Unit Charge',
    chargeType: 'unit',
    lineKey: 'sunday',
    unit: 'kWh',
    defaultRate: 2.5849,
  },
  THAILAND_SUNDAY_UNIT_CHARGE: {
    label: 'Sunday Unit Charge',
    chargeType: 'unit',
    lineKey: 'sunday',
    unit: 'kWh',
    defaultRate: 2.5849,
  },
  MISC_UNIT_CHARGE: {
    label: 'Misc Unit Charge',
    chargeType: 'unit',
    lineKey: 'misc',
    unit: 'kWh',
    defaultRate: 3.3437,
  },
  THAILAND_MISC_UNIT_CHARGE: {
    label: 'Misc Unit Charge',
    chargeType: 'unit',
    lineKey: 'misc',
    unit: 'kWh',
    defaultRate: 3.3437,
  },
  ON_PEAK_DEMAND_CHARGE: {
    label: 'On Peak Demand Charge',
    chargeType: 'demand',
    lineKey: 'onPeak',
    unit: 'kW',
  },
  THAILAND_ON_PEAK_DEMAND_CHARGE: {
    label: 'On Peak Demand Charge',
    chargeType: 'demand',
    lineKey: 'onPeak',
    unit: 'kW',
  },
  OFF_PEAK_DEMAND_CHARGE: {
    label: 'Off Peak Demand Charge',
    chargeType: 'demand',
    lineKey: 'offPeak',
    unit: 'kW',
  },
  THAILAND_OFF_PEAK_DEMAND_CHARGE: {
    label: 'Off Peak Demand Charge',
    chargeType: 'demand',
    lineKey: 'offPeak',
    unit: 'kW',
  },
  SUNDAY_DEMAND_CHARGE: {
    label: 'Sunday Demand Charge',
    chargeType: 'demand',
    lineKey: 'sunday',
    unit: 'kW',
  },
  THAILAND_SUNDAY_DEMAND_CHARGE: {
    label: 'Sunday Demand Charge',
    chargeType: 'demand',
    lineKey: 'sunday',
    unit: 'kW',
  },
  OIL_SURCHARGE: {
    label: 'Oil Surcharge',
    chargeType: 'unit',
    lineKey: 'oilSurcharge',
    unit: 'kWh',
  },
};

export const CHARGE_LABELS = Object.freeze({
  ...Object.fromEntries(
    Object.entries(CHARGE_FIELD_CONFIG).map(([key, config]) => [key, config.label]),
  ),
  totalCalculated: 'Total Calculated',
  kwhCharges: 'kWh Charges',
  kvaCharges: 'kVA Charges',
  serviceCharges: 'Service Charges',
  vatAmount: 'VAT Amount',
  reaAmount: 'REA Amount',
  ewuraAmount: 'EWURA Amount',
  THAILAND_TOTAL_UNITS: 'Thailand Total Units',
  THAILAND_BILLING_UNIT_COST: 'Thailand Billing Unit Cost',
  THAILAND_TOTAL_UNIT_CHARGES: 'Thailand Total Unit Charges',
  THAILAND_TOTAL_DEMAND_CHARGES: 'Thailand Total Demand Charges',
  THAILAND_GROSS_CALCULATED: 'Thailand Gross Calculated',
  THAILAND_OIL_SURCHARGE: 'Oil Surcharge',
  VAT: 'VAT',
  REA: 'REA',
  EWURA: 'EWURA',
});

export const THAILAND_UNIT_CODES = [
  'THAILAND_ON_PEAK_UNIT_CHARGE',
  'ON_PEAK_UNIT_CHARGE',
  'THAILAND_OFF_PEAK_UNIT_CHARGE',
  'OFF_PEAK_UNIT_CHARGE',
  'THAILAND_SUNDAY_UNIT_CHARGE',
  'SUNDAY_UNIT_CHARGE',
  'THAILAND_MISC_UNIT_CHARGE',
  'MISC_UNIT_CHARGE',
];

export const THAILAND_DEMAND_CODES = [
  'THAILAND_ON_PEAK_DEMAND_CHARGE',
  'ON_PEAK_DEMAND_CHARGE',
  'THAILAND_OFF_PEAK_DEMAND_CHARGE',
  'OFF_PEAK_DEMAND_CHARGE',
  'THAILAND_SUNDAY_DEMAND_CHARGE',
  'SUNDAY_DEMAND_CHARGE',
];

export const THAILAND_BASE_CODES = [
  ...THAILAND_UNIT_CODES,
  ...THAILAND_DEMAND_CODES,
  'OIL_SURCHARGE',
  'SERVICE_CHARGE',
];

export const THAILAND_MODE_TRIGGER_CODES = [
  ...THAILAND_UNIT_CODES,
  ...THAILAND_DEMAND_CODES,
  'OIL_SURCHARGE',
];

export const MYANMAR_BASE_CODES = [
  'KWH_FIXED_CHARGE',
  'KVA_DEMAND_CHARGE',
  'KVA_PER_UNIT_CHARGE',
  'SERVICE_CHARGE',
];

export const MYANMAR_PERCENTAGE_CODES = [
  'ADMINISTRATION_FEES',
  'COMMERCIAL_TAX',
];

export function getChargeCategoryCode(record = {}) {
  return record.category_code || record.categoryCode || record.code || '';
}

export function getChargeCategoryOrder(record = {}) {
  const rawOrder = record
    .order ?? record.calculation_order ?? record.sort_order ?? Number.MAX_SAFE_INTEGER;
  const parsed = Number(rawOrder);
  return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

export function isChargeCategoryActive(record = {}) {
  const hasStatus = Object.prototype.hasOwnProperty.call(record, 'status');
  const statusActive = !hasStatus || String(record.status).toLowerCase() === 'active';

  const hasIsActive = Object.prototype.hasOwnProperty.call(record, 'is_active');
  const isActive = !hasIsActive || record.is_active === true;

  return statusActive && isActive;
}

export function normalizeActiveChargeCategories(records = []) {
  return (Array.isArray(records) ? records : [])
    .filter((record) => record && isChargeCategoryActive(record))
    .sort((a, b) => getChargeCategoryOrder(a) - getChargeCategoryOrder(b));
}

export function getActiveChargeCodes(records = []) {
  return normalizeActiveChargeCategories(records)
    .map(getChargeCategoryCode)
    .filter(Boolean);
}

export function hasChargeCode(records = [], code = '') {
  return getActiveChargeCodes(records).includes(code);
}

export function hasAnyChargeCode(records = [], codes = []) {
  const activeCodes = new Set(getActiveChargeCodes(records));
  return codes.some((code) => activeCodes.has(code));
}

export function getChargeDefinition(code = '') {
  return CHARGE_FIELD_CONFIG[code] || null;
}

export function getChargeLabel(code = '') {
  return CHARGE_LABELS[code] || getChargeDefinition(code)?.label || code;
}

export function buildThailandUnitLines(records = []) {
  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || config.chargeType !== 'unit' || !THAILAND_UNIT_CODES.includes(code)) {
        return null;
      }

      return {
        key: config.lineKey,
        categoryCode: code,
        label: config.label,
        rate: config.defaultRate || 0,
      };
    })
    .filter(Boolean);
}

export function buildThailandDemandLines(records = []) {
  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || config.chargeType !== 'demand' || !THAILAND_DEMAND_CODES.includes(code)) {
        return null;
      }

      return {
        key: config.lineKey,
        categoryCode: code,
        label: config.label,
        rate: 0,
      };
    })
    .filter(Boolean);
}

export function buildMyanmarChargeLines(records = []) {
  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || (![...MYANMAR_BASE_CODES, ...MYANMAR_PERCENTAGE_CODES].includes(code))) {
        return null;
      }

      return {
        categoryCode: code,
        label: config.label,
        chargeType: config.chargeType,
        lineKey: config.lineKey || null,
        unit: config.unit || '',
      };
    })
    .filter(Boolean);
}

export function getDefaultPercentageDependencies(categoryCode = '') {
  if (categoryCode === 'ADMINISTRATION_FEES') {
    return ['KWH_FIXED_CHARGE', 'KVA_DEMAND_CHARGE', 'KVA_PER_UNIT_CHARGE', 'SERVICE_CHARGE'];
  }

  if (categoryCode === 'COMMERCIAL_TAX') {
    return ['ADMINISTRATION_FEES'];
  }

  return [];
}
