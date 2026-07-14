const LEGACY_TIME_OF_USE_PREFIX = ['THAI', 'LAND'].join('');
const legacyTimeOfUseCode = (suffix) => `${LEGACY_TIME_OF_USE_PREFIX}_${suffix}`;

export const TIME_OF_USE_LEGACY_CODES = Object.freeze({
  ON_PEAK_UNIT_CHARGE: legacyTimeOfUseCode('ON_PEAK_UNIT_CHARGE'),
  OFF_PEAK_UNIT_CHARGE: legacyTimeOfUseCode('OFF_PEAK_UNIT_CHARGE'),
  SUNDAY_UNIT_CHARGE: legacyTimeOfUseCode('SUNDAY_UNIT_CHARGE'),
  MISC_UNIT_CHARGE: legacyTimeOfUseCode('MISC_UNIT_CHARGE'),
  ON_PEAK_DEMAND_CHARGE: legacyTimeOfUseCode('ON_PEAK_DEMAND_CHARGE'),
  OFF_PEAK_DEMAND_CHARGE: legacyTimeOfUseCode('OFF_PEAK_DEMAND_CHARGE'),
  SUNDAY_DEMAND_CHARGE: legacyTimeOfUseCode('SUNDAY_DEMAND_CHARGE'),
  TOTAL_UNITS: legacyTimeOfUseCode('TOTAL_UNITS'),
  BILLING_UNIT_COST: legacyTimeOfUseCode('BILLING_UNIT_COST'),
  TOTAL_UNIT_CHARGES: legacyTimeOfUseCode('TOTAL_UNIT_CHARGES'),
  TOTAL_DEMAND_CHARGES: legacyTimeOfUseCode('TOTAL_DEMAND_CHARGES'),
  GROSS_CALCULATED: legacyTimeOfUseCode('GROSS_CALCULATED'),
  OIL_SURCHARGE: legacyTimeOfUseCode('OIL_SURCHARGE'),
});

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
  [TIME_OF_USE_LEGACY_CODES.ON_PEAK_UNIT_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.OFF_PEAK_UNIT_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.SUNDAY_UNIT_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.MISC_UNIT_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.ON_PEAK_DEMAND_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.OFF_PEAK_DEMAND_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.SUNDAY_DEMAND_CHARGE]: {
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
  [TIME_OF_USE_LEGACY_CODES.TOTAL_UNITS]: 'Time-of-use Total Units',
  [TIME_OF_USE_LEGACY_CODES.BILLING_UNIT_COST]: 'Time-of-use Billing Unit Cost',
  [TIME_OF_USE_LEGACY_CODES.TOTAL_UNIT_CHARGES]: 'Time-of-use Total Unit Charges',
  [TIME_OF_USE_LEGACY_CODES.TOTAL_DEMAND_CHARGES]: 'Time-of-use Total Demand Charges',
  [TIME_OF_USE_LEGACY_CODES.GROSS_CALCULATED]: 'Time-of-use Gross Calculated',
  [TIME_OF_USE_LEGACY_CODES.OIL_SURCHARGE]: 'Oil Surcharge',
  VAT: 'VAT',
  REA: 'REA',
  EWURA: 'EWURA',
});

export const TIME_OF_USE_UNIT_CODES = [
  TIME_OF_USE_LEGACY_CODES.ON_PEAK_UNIT_CHARGE,
  'ON_PEAK_UNIT_CHARGE',
  TIME_OF_USE_LEGACY_CODES.OFF_PEAK_UNIT_CHARGE,
  'OFF_PEAK_UNIT_CHARGE',
  TIME_OF_USE_LEGACY_CODES.SUNDAY_UNIT_CHARGE,
  'SUNDAY_UNIT_CHARGE',
  TIME_OF_USE_LEGACY_CODES.MISC_UNIT_CHARGE,
  'MISC_UNIT_CHARGE',
];

export const TIME_OF_USE_DEMAND_CODES = [
  TIME_OF_USE_LEGACY_CODES.ON_PEAK_DEMAND_CHARGE,
  'ON_PEAK_DEMAND_CHARGE',
  TIME_OF_USE_LEGACY_CODES.OFF_PEAK_DEMAND_CHARGE,
  'OFF_PEAK_DEMAND_CHARGE',
  TIME_OF_USE_LEGACY_CODES.SUNDAY_DEMAND_CHARGE,
  'SUNDAY_DEMAND_CHARGE',
];

export const TIME_OF_USE_BASE_CODES = [
  ...TIME_OF_USE_UNIT_CODES,
  ...TIME_OF_USE_DEMAND_CODES,
  'OIL_SURCHARGE',
  'SERVICE_CHARGE',
];

export const TIME_OF_USE_MODE_TRIGGER_CODES = [
  ...TIME_OF_USE_UNIT_CODES,
  ...TIME_OF_USE_DEMAND_CODES,
  'OIL_SURCHARGE',
];

export const STANDARD_TARIFF_BASE_CODES = [
  'KWH_FIXED_CHARGE',
  'KVA_DEMAND_CHARGE',
  'KVA_PER_UNIT_CHARGE',
  'SERVICE_CHARGE',
];

export const STANDARD_TARIFF_PERCENTAGE_CODES = [
  'ADMINISTRATION_FEES',
  'COMMERCIAL_TAX',
  'VAT',
  'REA',
  'EWURA',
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

export function buildTimeOfUseUnitLines(records = []) {
  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || config.chargeType !== 'unit' || !TIME_OF_USE_UNIT_CODES.includes(code)) {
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

export function buildTimeOfUseDemandLines(records = []) {
  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || config.chargeType !== 'demand' || !TIME_OF_USE_DEMAND_CODES.includes(code)) {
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

export function buildStandardTariffChargeLines(records = []) {
  const standardTariffCodes = [
    ...STANDARD_TARIFF_BASE_CODES,
    ...STANDARD_TARIFF_PERCENTAGE_CODES,
  ];

  return normalizeActiveChargeCategories(records)
    .map((category) => {
      const code = getChargeCategoryCode(category);
      const config = getChargeDefinition(code);
      if (!config || !standardTariffCodes.includes(code)) {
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
