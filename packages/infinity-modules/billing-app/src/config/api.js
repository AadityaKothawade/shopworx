/**
 * API Configuration for Electricity Billing System
 * Centralized configuration for all API endpoints and settings
 */

import appConfig from './appConfig';

// Environment-based configuration
const isDevelopment = process.env.NODE_ENV === 'development';

function getDefaultBaseUrl() {
  if (typeof window === 'undefined') {
    return isDevelopment ? 'http://localhost:8081' : '';
  }

  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8081';
  }

  return `${window.location.protocol}//${window.location.host}`;
}

// API Base Configuration
export const API_CONFIG = {
  // Base URL - runtime config first, then existing fallback behavior
  BASE_URL: appConfig.getApiBaseUrl() || getDefaultBaseUrl(),

  // API Endpoints following the platform pattern
  ENDPOINTS: {
    // Cost Categories Management
    COST_CATEGORIES: '/server/elements/cost_categories/records',

    // Billing Rates Management
    BILLING_RATES: '/server/elements/billing_rates/records',

    // Billing Records Management
    BILLING_RECORDS: '/server/elements/billing_records/records',

    // Consumption Readings
    CONSUMPTION_READINGS: '/server/elements/consumption_readings/records',
  },

  // Request Configuration
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second base delay

  // Headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },

  // Authentication (if needed)
  AUTH: {
    // Add authentication configuration here if required
    // TOKEN_HEADER: 'Authorization',
    // TOKEN_PREFIX: 'Bearer '
  },
};

// Query Builder Helpers
export const QUERY_BUILDERS = {
  /**
   * Builds date range query for MongoDB
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @param {string} startField - Start date field name
   * @param {string} endField - End date field name
   * @returns {Object} MongoDB query object
   */
  dateRange(startDate, endDate, startField = 'created_at', endField = null) {
    const query = {};

    if (startDate) {
      query[startField] = { $gte: new Date(startDate).getTime() };
    }

    if (endDate) {
      const field = endField || startField;
      if (query[field]) {
        query[field].$lte = new Date(endDate).getTime();
      } else {
        query[field] = { $lte: new Date(endDate).getTime() };
      }
    }

    return query;
  },

  /**
   * Builds active records query
   * @returns {Object} MongoDB query object
   */
  activeOnly() {
    return { is_active: true };
  },

  /**
   * Builds category filter query
   * @param {string} category - Category to filter by
   * @returns {Object} MongoDB query object
   */
  byCategory(category) {
    return { cost_category: category };
  },

  /**
   * Builds effective rate query for a specific date
   * @param {string} category - Cost category
   * @param {Date} date - Date to check effectiveness
   * @returns {Object} MongoDB query object
   */
  effectiveRate(category, date) {
    let year;
    let month;
    let day;

    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      [year, month, day] = date.split('-').map((value) => parseInt(value, 10));
    } else {
      const parsedDate = new Date(date);
      year = parsedDate.getFullYear();
      month = parsedDate.getMonth() + 1;
      day = parsedDate.getDate();
    }

    const yearPart = year * 10000;
    const monthPart = month * 100;
    const effectiveDate = yearPart + monthPart + day;
    return {
      cost_category: category,
      is_active: true,
      effective_from: { $lte: effectiveDate },
      effective_to: { $gte: effectiveDate },
    };
  },

  /**
   * Builds billing period query
   * @param {Date} startDate - Billing period start
   * @param {Date} endDate - Billing period end
   * @returns {Object} MongoDB query object
   */
  billingPeriod(startDate, endDate) {
    return {
      billing_period_start: { $gte: new Date(startDate).getTime() },
      billing_period_end: { $lte: new Date(endDate).getTime() },
    };
  },

  /**
   * Builds variance analysis query
   * @param {number} minVariance - Minimum variance amount
   * @param {number} maxVariance - Maximum variance amount
   * @returns {Object} MongoDB query object
   */
  varianceRange(minVariance, maxVariance = null) {
    const query = {};

    if (minVariance !== null && minVariance !== undefined) {
      query.variance = { $gte: minVariance };
    }

    if (maxVariance !== null && maxVariance !== undefined) {
      if (query.variance) {
        query.variance.$lte = maxVariance;
      } else {
        query.variance = { $lte: maxVariance };
      }
    }

    return query;
  },
};

// Common query patterns
export const COMMON_QUERIES = {
  // Get all active cost categories ordered by calculation order
  ACTIVE_COST_CATEGORIES: {
    query: { is_active: true },
    sort: { calculation_order: 1 },
  },

  // Get all active rates
  ACTIVE_RATES: {
    query: { is_active: true },
    sort: { cost_category: 1, effective_from: -1 },
  },

  // Get recent billing records
  RECENT_BILLING_RECORDS: {
    query: {},
    sort: { created_at: -1 },
    limit: 50,
  },

  // Get high variance records (>5%)
  HIGH_VARIANCE_RECORDS: {
    query: {
      $or: [
        { variance: { $gt: 0 } }, // Positive variance
        { variance: { $lt: 0 } }, // Negative variance
      ],
    },
    sort: { variance: -1 },
  },
};

// Error codes and messages
export const API_ERRORS = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  SERVER_ERROR: 'SERVER_ERROR',

  MESSAGES: {
    NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
    TIMEOUT_ERROR: 'Request timed out. Please try again.',
    VALIDATION_ERROR: 'Invalid data provided. Please check your input.',
    NOT_FOUND: 'Requested resource not found.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    SERVER_ERROR: 'Server error occurred. Please try again later.',
  },
};

// Development/Debug Configuration
export const DEBUG_CONFIG = {
  ENABLE_LOGGING: isDevelopment,
  LOG_REQUESTS: isDevelopment,
  LOG_RESPONSES: isDevelopment,
  MOCK_DELAY: isDevelopment ? 500 : 0, // Simulate network delay in development
};

export default {
  API_CONFIG,
  QUERY_BUILDERS,
  COMMON_QUERIES,
  API_ERRORS,
  DEBUG_CONFIG,
};
