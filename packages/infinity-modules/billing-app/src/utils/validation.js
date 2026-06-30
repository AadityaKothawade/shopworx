/**
 * Comprehensive Form Validation Utilities
 * Provides validation rules and functions for all forms in the application
 *
 * @deprecated This file is deprecated in favor of /config/validationConfig.js
 * Please use the centralized validation configuration for new code.
 * This file is kept for backward compatibility only.
 */

// Import centralized validation config for new implementations
// import validationConfig from '../config/validationConfig'

import appConfig from '../config/appConfig';

/**
 * Common validation rules
 */
export const ValidationRules = {
  // Required field validation
  required: (fieldName = 'Field') => [
    (v) => !!v || `${fieldName} is required`,
  ],

  // Email validation
  email: [
    (v) => !!v || 'Email is required',
    (v) => /.+@.+\..+/.test(v) || 'Email must be valid',
  ],

  // Number validation
  number: (fieldName = 'Value', min = null, max = null) => {
    const rules = [
      (v) => v !== null && v !== undefined && v !== '' || `${fieldName} is required`,
      (v) => !isNaN(parseFloat(v)) || `${fieldName} must be a valid number`,
    ];

    if (min !== null) {
      rules.push((v) => parseFloat(v) >= min || `${fieldName} must be at least ${min}`);
    }

    if (max !== null) {
      rules.push((v) => parseFloat(v) <= max || `${fieldName} must be at most ${max}`);
    }

    return rules;
  },

  // Positive number validation
  positiveNumber: (fieldName = 'Value', allowZero = true) => {
    const rules = [
      (v) => v !== null && v !== undefined && v !== '' || `${fieldName} is required`,
      (v) => !isNaN(parseFloat(v)) || `${fieldName} must be a valid number`,
    ];

    if (allowZero) {
      rules.push((v) => parseFloat(v) >= 0 || `${fieldName} must be non-negative`);
    } else {
      rules.push((v) => parseFloat(v) > 0 || `${fieldName} must be positive`);
    }

    return rules;
  },

  // Date validation
  date: (fieldName = 'Date') => [
    (v) => !!v || `${fieldName} is required`,
    (v) => {
      const date = new Date(v);
      return !isNaN(date.getTime()) || `${fieldName} must be a valid date`;
    },
  ],

  // Date range validation
  dateRange: (startDate, endDate, fieldName = 'Date range') => [
    (v) => !!v || `${fieldName} is required`,
    (v) => {
      if (!startDate || !endDate) return true;
      const start = new Date(startDate);
      const end = new Date(endDate);
      const current = new Date(v);
      return current >= start && current <= end || `${fieldName} must be between ${startDate} and ${endDate}`;
    },
  ],

  // Future date validation
  futureDate: (fieldName = 'Date') => [
    (v) => !!v || `${fieldName} is required`,
    (v) => {
      const date = new Date(v);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return date >= today || `${fieldName} cannot be in the past`;
    },
  ],

  // Past date validation
  pastDate: (fieldName = 'Date') => [
    (v) => !!v || `${fieldName} is required`,
    (v) => {
      const date = new Date(v);
      const today = new Date();
      return date <= today || `${fieldName} cannot be in the future`;
    },
  ],

  // Text length validation
  textLength: (fieldName = 'Text', min = 0, max = 255) => {
    const rules = [];

    if (min > 0) {
      rules.push((v) => !!v || `${fieldName} is required`);
      rules.push((v) => (v && v.length >= min) || `${fieldName} must be at least ${min} characters`);
    }

    if (max > 0) {
      rules.push((v) => !v || v.length <= max || `${fieldName} must be at most ${max} characters`);
    }

    return rules;
  },

  // Currency validation
  currency: (fieldName = 'Amount', min = 0, max = 999999999) => {
    const currencySymbol = appConfig.getCurrencySymbol();

    return [
      (v) => v !== null && v !== undefined && v !== '' || `${fieldName} is required`,
      (v) => !isNaN(parseFloat(v)) || `${fieldName} must be a valid amount`,
      (v) => parseFloat(v) >= min || `${fieldName} must be at least ${min.toLocaleString()} ${currencySymbol}`,
      (v) => parseFloat(v) <= max || `${fieldName} must be at most ${max.toLocaleString()} ${currencySymbol}`,
    ];
  },

  // Percentage validation
  percentage: (fieldName = 'Percentage', min = 0, max = 100) => [
    (v) => v !== null && v !== undefined && v !== '' || `${fieldName} is required`,
    (v) => !isNaN(parseFloat(v)) || `${fieldName} must be a valid percentage`,
    (v) => parseFloat(v) >= min || `${fieldName} must be at least ${min}%`,
    (v) => parseFloat(v) <= max || `${fieldName} must be at most ${max}%`,
  ],
};

/**
 * Business-specific validation rules
 */
export const BusinessValidationRules = {
  // kWh consumption validation
  kwhConsumption: [
    (v) => v !== null && v !== undefined && v !== '' || 'kWh consumption is required',
    (v) => !isNaN(parseFloat(v)) || 'kWh consumption must be a valid number',
    (v) => parseFloat(v) >= 0 || 'kWh consumption cannot be negative',
    (v) => parseFloat(v) <= 1000000 || 'kWh consumption seems unusually high (max 1,000,000 kWh)',
  ],

  // kVA demand validation
  kvaDemand: [
    (v) => v !== null && v !== undefined && v !== '' || 'kVA demand is required',
    (v) => !isNaN(parseFloat(v)) || 'kVA demand must be a valid number',
    (v) => parseFloat(v) >= 0 || 'kVA demand cannot be negative',
    (v) => parseFloat(v) <= 10000 || 'kVA demand seems unusually high (max 10,000 kVA)',
  ],

  // Meter reading validation
  meterReading: [
    (v) => v !== null && v !== undefined && v !== '' || 'Meter reading is required',
    (v) => !isNaN(parseFloat(v)) || 'Meter reading must be a valid number',
    (v) => parseFloat(v) >= 0 || 'Meter reading cannot be negative',
    (v) => parseFloat(v) <= 99999999 || 'Meter reading seems unusually high',
  ],

  // Billing rate validation
  billingRate: (rateType = 'FIXED') => {
    if (rateType === 'PERCENTAGE') {
      return [
        (v) => v !== null && v !== undefined && v !== '' || 'Rate is required',
        (v) => !isNaN(parseFloat(v)) || 'Rate must be a valid number',
        (v) => parseFloat(v) >= 0 || 'Rate cannot be negative',
        (v) => parseFloat(v) <= 100 || 'Percentage rate cannot exceed 100%',
      ];
    }
    return [
      (v) => v !== null && v !== undefined && v !== '' || 'Rate is required',
      (v) => !isNaN(parseFloat(v)) || 'Rate must be a valid number',
      (v) => parseFloat(v) >= 0 || 'Rate cannot be negative',
      (v) => parseFloat(v) <= 999999999 || 'Rate seems unusually high',
    ];
  },

  // Billing period validation
  billingPeriod: (startDate, endDate) => ({
    startDate: [
      (v) => !!v || 'Start date is required',
      (v) => {
        if (!v || !endDate) return true;
        return new Date(v) < new Date(endDate) || 'Start date must be before end date';
      },
      (v) => {
        if (!v) return true;
        return new Date(v) <= new Date() || 'Start date cannot be in the future';
      },
    ],
    endDate: [
      (v) => !!v || 'End date is required',
      (v) => {
        if (!v || !startDate) return true;
        return new Date(v) > new Date(startDate) || 'End date must be after start date';
      },
      (v) => {
        if (!v) return true;
        return new Date(v) <= new Date() || 'End date cannot be in the future';
      },
    ],
  }),

  // Rate effective period validation
  rateEffectivePeriod: (effectiveFrom, effectiveTo) => ({
    effectiveFrom: [
      (v) => !!v || 'Effective from date is required',
      (v) => {
        if (!v || !effectiveTo) return true;
        return new Date(v) < new Date(effectiveTo) || 'Effective from date must be before effective to date';
      },
    ],
    effectiveTo: [
      (v) => !!v || 'Effective to date is required',
      (v) => {
        if (!v || !effectiveFrom) return true;
        return new Date(v) > new Date(effectiveFrom) || 'Effective to date must be after effective from date';
      },
    ],
  }),
};

/**
 * Form validation utilities
 */
export class FormValidator {
  /**
   * Validates a form object against validation rules
   * @param {Object} formData - Form data to validate
   * @param {Object} validationRules - Validation rules object
   * @returns {Object} Validation result with isValid flag and errors
   */
  static validateForm(formData, validationRules) {
    const errors = {};
    let isValid = true;

    Object.keys(validationRules).forEach((field) => {
      const rules = validationRules[field];
      const value = formData[field];
      const fieldErrors = [];

      if (Array.isArray(rules)) {
        rules.forEach((rule) => {
          if (typeof rule === 'function') {
            const result = rule(value);
            if (result !== true) {
              fieldErrors.push(result);
            }
          }
        });
      }

      if (fieldErrors.length > 0) {
        errors[field] = fieldErrors;
        isValid = false;
      }
    });

    return {
      isValid,
      errors,
      errorCount: Object.keys(errors).length,
    };
  }

  /**
   * Validates a single field
   * @param {any} value - Field value
   * @param {Array} rules - Array of validation rules
   * @returns {Object} Validation result
   */
  static validateField(value, rules) {
    const errors = [];

    if (Array.isArray(rules)) {
      rules.forEach((rule) => {
        if (typeof rule === 'function') {
          const result = rule(value);
          if (result !== true) {
            errors.push(result);
          }
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      firstError: errors.length > 0 ? errors[0] : null,
    };
  }

  /**
   * Creates a real-time validator for Vue components
   * @param {Object} validationRules - Validation rules
   * @returns {Function} Validator function
   */
  static createRealTimeValidator(validationRules) {
    return function (formData) {
      return FormValidator.validateForm(formData, validationRules);
    };
  }

  /**
   * Validates meter reading sequence
   * @param {number} initialReading - Initial meter reading
   * @param {number} finalReading - Final meter reading
   * @returns {Object} Validation result
   */
  static validateMeterReadingSequence(initialReading, finalReading) {
    const errors = [];

    if (typeof initialReading !== 'number' || isNaN(initialReading)) {
      errors.push('Initial reading must be a valid number');
    }

    if (typeof finalReading !== 'number' || isNaN(finalReading)) {
      errors.push('Final reading must be a valid number');
    }

    if (errors.length === 0 && finalReading < initialReading) {
      errors.push('Final reading must be greater than or equal to initial reading');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validates billing calculation inputs
   * @param {Object} calculationData - Calculation input data
   * @returns {Object} Validation result
   */
  static validateBillingCalculation(calculationData) {
    const errors = [];

    // Validate consumption data
    if (!calculationData.consumptionData) {
      errors.push('Consumption data is required');
    } else {
      if (typeof calculationData.consumptionData.totalConsumption !== 'number'
          || calculationData.consumptionData.totalConsumption < 0) {
        errors.push('Total consumption must be a non-negative number');
      }

      const meterValidation = this.validateMeterReadingSequence(
        calculationData.consumptionData.initialReading,
        calculationData.consumptionData.finalReading,
      );

      if (!meterValidation.isValid) {
        errors.push(...meterValidation.errors);
      }
    }

    // Validate kVA demand
    if (typeof calculationData.kvaDemand !== 'number' || calculationData.kvaDemand < 0) {
      errors.push('kVA demand must be a non-negative number');
    }

    // Validate billing date
    if (!calculationData.billingDate || isNaN(new Date(calculationData.billingDate).getTime())) {
      errors.push('Valid billing date is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validates rate overlap for the same cost category
   * @param {Object} newRate - New rate to validate
   * @param {Array} existingRates - Existing rates
   * @param {string} excludeId - ID to exclude from overlap check
   * @returns {Object} Validation result
   */
  static validateRateOverlap(newRate, existingRates, excludeId = null) {
    const errors = [];

    const overlappingRates = existingRates.filter((rate) => {
      if (excludeId && rate.id === excludeId) return false;
      if (rate.costCategory !== newRate.costCategory) return false;
      if (!rate.isActive) return false;

      // Check for date overlap
      const newStart = new Date(newRate.effectiveFrom);
      const newEnd = new Date(newRate.effectiveTo);
      const existingStart = new Date(rate.effectiveFrom);
      const existingEnd = new Date(rate.effectiveTo);

      return newStart <= existingEnd && existingStart <= newEnd;
    });

    if (overlappingRates.length > 0) {
      const overlappingRate = overlappingRates[0];
      errors.push(
        `Rate overlaps with existing rate (ID: ${overlappingRate.id}) `
        + `effective from ${new Date(overlappingRate.effectiveFrom).toLocaleDateString()} `
        + `to ${new Date(overlappingRate.effectiveTo).toLocaleDateString()}`,
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
      overlappingRates,
    };
  }
}

/**
 * Validation error formatter
 */
export class ValidationErrorFormatter {
  /**
   * Formats validation errors for display
   * @param {Object} validationResult - Result from FormValidator
   * @returns {Array} Formatted error messages
   */
  static formatErrors(validationResult) {
    const formattedErrors = [];

    if (validationResult.errors) {
      Object.keys(validationResult.errors).forEach((field) => {
        const fieldErrors = validationResult.errors[field];
        fieldErrors.forEach((error) => {
          formattedErrors.push({
            field,
            message: error,
            type: 'validation',
          });
        });
      });
    }

    return formattedErrors;
  }

  /**
   * Creates a summary of validation errors
   * @param {Object} validationResult - Result from FormValidator
   * @returns {string} Error summary
   */
  static createErrorSummary(validationResult) {
    if (validationResult.isValid) {
      return 'All fields are valid';
    }

    const errorCount = validationResult.errorCount || 0;
    const fieldCount = Object.keys(validationResult.errors || {}).length;

    return `${errorCount} validation error${errorCount !== 1 ? 's' : ''} found in ${fieldCount} field${fieldCount !== 1 ? 's' : ''}`;
  }
}

export default {
  ValidationRules,
  BusinessValidationRules,
  FormValidator,
  ValidationErrorFormatter,
};
