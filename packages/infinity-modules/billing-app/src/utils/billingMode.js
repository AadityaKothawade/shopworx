import appConfig from '../config/appConfig';
import {
  THAILAND_MODE_TRIGGER_CODES,
  MYANMAR_BASE_CODES,
  MYANMAR_PERCENTAGE_CODES,
  getActiveChargeCodes,
} from './chargeMaster';

export const BILLING_MODE = {
  AUTO: 'AUTO',
  STANDARD: 'STANDARD',
  MYANMAR: 'MYANMAR',
  THAILAND_TOU: 'THAILAND_TOU',
};

const EXPLICIT_MODE_MAP = {
  auto: BILLING_MODE.AUTO,
  standard: BILLING_MODE.STANDARD,
  myanmar: BILLING_MODE.MYANMAR,
  thailand: BILLING_MODE.THAILAND_TOU,
  thailand_tou: BILLING_MODE.THAILAND_TOU,
};

function normalizeConfiguredMode(mode = '') {
  const normalized = String(mode || '').trim().toLowerCase();
  return EXPLICIT_MODE_MAP[normalized] || BILLING_MODE.AUTO;
}

function getConfiguredMode(overrideMode) {
  if (overrideMode !== undefined && overrideMode !== null && overrideMode !== '') {
    return normalizeConfiguredMode(overrideMode);
  }

  if (typeof appConfig.getBillingMode === 'function') {
    return normalizeConfiguredMode(appConfig.getBillingMode());
  }

  return BILLING_MODE.AUTO;
}

function collectCandidateSources(context = {}) {
  return [
    context.record,
    context.billData,
    context.calculatedBill,
    context.consumptionData,
    context.manualData,
  ].filter(Boolean);
}

function extractSavedCalculationMode(context = {}) {
  const sources = collectCandidateSources(context);

  for (const source of sources) {
    const calculationMode = source?.calculationMode;
    if (typeof calculationMode === 'string' && calculationMode.trim() !== '') {
      return calculationMode.trim().toUpperCase();
    }
  }

  return '';
}

function extractActiveChargeCodes(context = {}) {
  return getActiveChargeCodes(context.activeCategories || []);
}

function hasThailandTouData(context = {}) {
  const sources = collectCandidateSources(context);

  for (const source of sources) {
    const touBreakdown = source?.touBreakdown || source?.thailandUnits || source?.consumptionData?.touBreakdown;
    if (touBreakdown && Object.values(touBreakdown).some((line) => (parseFloat(line?.units) || 0) > 0)) {
      return true;
    }
  }

  return false;
}

export function resolveBillingMode(context = {}) {
  const configuredMode = getConfiguredMode(context.configMode);
  if (configuredMode !== BILLING_MODE.AUTO) {
    return configuredMode;
  }

  const savedCalculationMode = extractSavedCalculationMode(context);
  if (savedCalculationMode === BILLING_MODE.THAILAND_TOU) {
    return BILLING_MODE.THAILAND_TOU;
  }

  if (savedCalculationMode === BILLING_MODE.MYANMAR) {
    return BILLING_MODE.MYANMAR;
  }

  const activeChargeCodes = extractActiveChargeCodes(context);
  if (activeChargeCodes.some((code) => THAILAND_MODE_TRIGGER_CODES.includes(code))) {
    return BILLING_MODE.THAILAND_TOU;
  }

  const myanmarChargeCodes = [...MYANMAR_BASE_CODES, ...MYANMAR_PERCENTAGE_CODES];
  if (activeChargeCodes.some((code) => myanmarChargeCodes.includes(code))) {
    return BILLING_MODE.MYANMAR;
  }

  if (hasThailandTouData(context)) {
    return BILLING_MODE.THAILAND_TOU;
  }

  return BILLING_MODE.STANDARD;
}

export function isThailandBillingMode(mode = '') {
  return String(mode || '').toUpperCase() === BILLING_MODE.THAILAND_TOU;
}

export function isMyanmarBillingMode(mode = '') {
  return String(mode || '').toUpperCase() === BILLING_MODE.MYANMAR;
}
