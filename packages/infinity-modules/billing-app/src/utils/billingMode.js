import appConfig from '../config/appConfig';

export const BILLING_MODE = {
  AUTO: 'AUTO',
  STANDARD: 'STANDARD',
  TIME_OF_USE: 'TIME_OF_USE',
  MYANMAR: 'MYANMAR',
  THAILAND_TOU: 'THAILAND_TOU',
};

const EXPLICIT_MODE_MAP = {
  auto: BILLING_MODE.AUTO,
  standard: BILLING_MODE.STANDARD,
  time_of_use: BILLING_MODE.TIME_OF_USE,
  timeofuse: BILLING_MODE.TIME_OF_USE,
  onpeak: BILLING_MODE.TIME_OF_USE,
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

function getConfiguredCapabilities(context = {}) {
  if (context.billingCapabilities) {
    return context.billingCapabilities;
  }

  if (typeof appConfig.getBillingCapabilities === 'function') {
    return appConfig.getBillingCapabilities();
  }

  return {};
}

export function resolveBillingMode(context = {}) {
  const configuredCapabilities = getConfiguredCapabilities(context);

  if (configuredCapabilities.timeOfUse === true) {
    return BILLING_MODE.TIME_OF_USE;
  }

  if (configuredCapabilities.timeOfUse === false) {
    return BILLING_MODE.STANDARD;
  }

  const configuredMode = getConfiguredMode(context.configMode);
  if (configuredMode !== BILLING_MODE.AUTO) {
    return configuredMode;
  }

  return BILLING_MODE.STANDARD;
}

export function isTimeOfUseBillingMode(mode = '') {
  const normalizedMode = String(mode || '').toUpperCase();
  return normalizedMode === BILLING_MODE.TIME_OF_USE
    || normalizedMode === BILLING_MODE.THAILAND_TOU;
}

export function isThailandBillingMode(mode = '') {
  return isTimeOfUseBillingMode(mode);
}

export function isMyanmarBillingMode(mode = '') {
  return String(mode || '').toUpperCase() === BILLING_MODE.MYANMAR;
}
