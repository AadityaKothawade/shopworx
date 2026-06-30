/**
 * Application Configuration Service
 * Handles environment-based configuration for different deployments
 */

class AppConfig {
  constructor() {
    this.runtimeConfig = {};
    this.parentStore = null;

    // Currency Configuration
    this.currency = {
      code: 'TZS',
      symbol: 'TZS',
      decimalPlaces: 2,
    };

    // Localization Configuration
    this.locale = {
      code: 'en-US',
      timezone: 'Africa/Dar_es_Salaam',
      dateFormat: 'DD/MM/YYYY',
      numberFormat: 'en-US',
    };

    // Regional Configuration
    this.region = {
      countryCode: 'TZ',
      countryName: 'Tanzania',
    };

    this.site = {
      name: 'tanzania',
    };

    // Application Configuration
    this.app = {
      name: 'Electricity Billing System',
      version: '1.0.0',
      company: 'ShopWorx Integration',
    };

    // API Configuration
    this.api = {
      baseUrl: '',
      timeout: 30000,
      enableRealApi: false,
      enableMockData: false,
      platformCustomerId: null,
      platformUserId: null,
    };

    // Feature Flags
    this.features = {
      enableMockData: false,
      enableAnalytics: false,
      debugMode: false,
    };

    this.billing = {
      mode: 'auto',
    };
  }

  setRuntimeConfig(runtimeConfig = {}) {
    this.runtimeConfig = runtimeConfig;

    if (runtimeConfig.currency) {
      this.currency = { ...this.currency, ...runtimeConfig.currency };
    }

    if (runtimeConfig.locale) {
      this.locale = { ...this.locale, ...runtimeConfig.locale };
    }

    if (runtimeConfig.region) {
      this.region = { ...this.region, ...runtimeConfig.region };
    }

    if (runtimeConfig.site) {
      this.site = { ...this.site, ...runtimeConfig.site };
      if (runtimeConfig.site.name) {
        this.app = { ...this.app, name: runtimeConfig.site.name };
      }
    }

    if (runtimeConfig.app) {
      this.app = { ...this.app, ...runtimeConfig.app };
    }

    if (runtimeConfig.api) {
      this.api = { ...this.api, ...runtimeConfig.api };
    }

    if (runtimeConfig.features) {
      this.features = { ...this.features, ...runtimeConfig.features };
    }

    if (runtimeConfig.billing) {
      this.billing = { ...this.billing, ...runtimeConfig.billing };
    }
  }

  setParentStore(store) {
    this.parentStore = store || null;
  }

  getParentUserDetails() {
    const state = this.parentStore && this.parentStore.state;
    return state && state.user && state.user.me ? state.user.me : null;
  }

  /**
   * Get currency configuration
   * @returns {Object} Currency configuration
   */
  getCurrency() {
    return this.currency;
  }

  /**
   * Get currency code
   * @returns {string} Currency code (e.g., 'TZS', 'USD', 'EUR')
   */
  getCurrencyCode() {
    return this.currency.code;
  }

  /**
   * Get currency symbol
   * @returns {string} Currency symbol for display
   */
  getCurrencySymbol() {
    return this.currency.symbol;
  }

  /**
   * Get currency decimal places
   * @returns {number} Number of decimal places for currency
   */
  getCurrencyDecimalPlaces() {
    return this.currency.decimalPlaces;
  }

  /**
   * Get locale configuration
   * @returns {Object} Locale configuration
   */
  getLocale() {
    return this.locale;
  }

  /**
   * Get locale code for number/date formatting
   * @returns {string} Locale code (e.g., 'en-US', 'sw-TZ')
   */
  getLocaleCode() {
    return this.locale.code;
  }

  /**
   * Get timezone
   * @returns {string} Timezone identifier
   */
  getTimezone() {
    return this.locale.timezone;
  }

  /**
   * Get regional configuration
   * @returns {Object} Regional configuration
   */
  getRegion() {
    return this.region;
  }

  /**
   * Get country name
   * @returns {string} Country name
   */
  getCountryName() {
    return this.region.countryName;
  }

  getCountryCode() {
    return this.region.countryCode;
  }

  getSite() {
    return this.site;
  }

  getSiteName() {
    return this.site.name;
  }

  /**
   * Get application configuration
   * @returns {Object} Application configuration
   */
  getApp() {
    return this.app;
  }

  /**
   * Get application name
   * @returns {string} Application name
   */
  getAppName() {
    return this.site.name || this.app.name;
  }

  /**
   * Get company name
   * @returns {string} Company name
   */
  getCompanyName() {
    return this.app.company;
  }

  getBilling() {
    return this.billing;
  }

  getBillingMode() {
    return this.billing.mode || 'auto';
  }

  getApi() {
    return this.api;
  }

  getApiBaseUrl() {
    return this.api.baseUrl;
  }

  getPlatformCustomerId() {
    const me = this.getParentUserDetails();
    return (me && me.customer && me.customer.id) || this.api.platformCustomerId;
  }

  getPlatformUserId() {
    const me = this.getParentUserDetails();
    return (me && me.user && me.user.id) || this.api.platformUserId;
  }

  isRealApiEnabled() {
    return this.api.enableRealApi === true;
  }

  isMockDataEnabled() {
    return this.features.enableMockData === true || this.api.enableMockData === true;
  }

  /**
   * Check if a feature is enabled
   * @param {string} featureName - Name of the feature
   * @returns {boolean} True if feature is enabled
   */
  isFeatureEnabled(featureName) {
    return this.features[featureName] || false;
  }

  /**
   * Get all configuration as a single object
   * @returns {Object} Complete configuration
   */
  getAll() {
    return {
      currency: this.currency,
      locale: this.locale,
      region: this.region,
      site: this.site,
      app: this.app,
      api: this.api,
      features: this.features,
      billing: this.billing,
    };
  }

  /**
   * Format currency amount according to configuration
   * @param {number} amount - Amount to format
   * @param {Object} options - Formatting options
   * @returns {string} Formatted currency string
   */
  formatCurrency(amount, options = {}) {
    if (!amount && amount !== 0) return `0 ${this.currency.symbol}`;

    const {
      showSymbol = true,
      useShortFormat = false,
      decimalPlaces = this.currency.decimalPlaces,
    } = options;

    let formattedAmount = amount;

    // Apply short format for large numbers
    if (useShortFormat) {
      if (amount >= 1000000000) {
        formattedAmount = `${(amount / 1000000000).toFixed(1)}B`;
      } else if (amount >= 1000000) {
        formattedAmount = `${(amount / 1000000).toFixed(1)}M`;
      } else if (amount >= 1000) {
        formattedAmount = `${(amount / 1000).toFixed(1)}K`;
      } else {
        formattedAmount = amount.toLocaleString(this.locale.code, {
          minimumFractionDigits: decimalPlaces,
          maximumFractionDigits: decimalPlaces,
        });
      }
    } else {
      formattedAmount = amount.toLocaleString(this.locale.code, {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      });
    }

    return showSymbol ? `${formattedAmount} ${this.currency.symbol}` : formattedAmount;
  }

  /**
   * Format number according to locale configuration
   * @param {number} value - Number to format
   * @param {number} decimals - Number of decimal places
   * @returns {string} Formatted number string
   */
  formatNumber(value, decimals = 0) {
    if (!value && value !== 0) return '0';

    return value.toLocaleString(this.locale.code, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  /**
   * Format date according to locale configuration
   * @param {Date|string} date - Date to format
   * @param {Object} options - Formatting options
   * @returns {string} Formatted date string
   */
  formatDate(date, options = {}) {
    if (!date) return '';

    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid Date';

    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: this.locale.timezone,
    };

    return dateObj.toLocaleDateString(this.locale.code, { ...defaultOptions, ...options });
  }

  /**
   * Format date and time according to locale configuration
   * @param {Date|string} date - Date to format
   * @param {Object} options - Formatting options
   * @returns {string} Formatted date and time string
   */
  formatDateTime(date, options = {}) {
    if (!date) return '';

    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'Invalid Date';

    const defaultOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: this.locale.timezone,
    };

    return dateObj.toLocaleString(this.locale.code, { ...defaultOptions, ...options });
  }
}

// Create and export singleton instance
const appConfig = new AppConfig();

export default appConfig;
export { AppConfig };
