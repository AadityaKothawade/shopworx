/**
 * Energy Dashboard Data Models
 *
 * This file defines the data structures and validation functions
 * for all energy data types used in the dashboard.
 */

/**
 * Validates if a value is a valid number
 * @param {*} value - Value to validate
 * @returns {boolean} - True if valid number
 */
export const isValidNumber = (value) => typeof value === 'number' && !isNaN(value) && isFinite(value);

/**
 * Validates if a value is a valid date
 * @param {*} value - Value to validate
 * @returns {boolean} - True if valid date
 */
export const isValidDate = (value) => value instanceof Date && !isNaN(value.getTime());

/**
 * Validates if a value is a non-empty string
 * @param {*} value - Value to validate
 * @returns {boolean} - True if valid string
 */
export const isValidString = (value) => typeof value === 'string' && value.trim().length > 0;

/**
 * MTD Billing Data Model
 */
export class MTDBillingData {
  constructor(data = {}) {
    this.billAmount = data.billAmount ?? null;
    this.billingPeriod = {
      startDate: data.billingPeriod?.startDate || null,
      endDate: data.billingPeriod?.endDate || null,
    };
    this.htMeterReading = data.htMeterReading || 0;
    this.currency = data.currency || '';
  }

  /**
   * Validates the MTD billing data
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (this.billAmount !== null && (!isValidNumber(this.billAmount) || this.billAmount < 0)) {
      errors.push('billAmount must be a valid non-negative number');
    }

    if (!isValidNumber(this.htMeterReading) || this.htMeterReading < 0) {
      errors.push('htMeterReading must be a valid non-negative number');
    }

    if (!isValidString(this.currency)) {
      errors.push('currency must be a valid string');
    }

    if (this.billingPeriod.startDate && !isValidDate(this.billingPeriod.startDate)) {
      errors.push('billingPeriod.startDate must be a valid date');
    }

    if (this.billingPeriod.endDate && !isValidDate(this.billingPeriod.endDate)) {
      errors.push('billingPeriod.endDate must be a valid date');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Diesel Consumption Data Model
 */
export class DieselConsumptionData {
  constructor(data = {}) {
    this.totalLitres = data.totalLitres || 0;
    this.totalKwh = data.totalKwh || 0;
    this.efficiency = data.efficiency || 0;
    this.dailyConsumption = data.dailyConsumption || [];
  }

  /**
   * Validates the diesel consumption data
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!isValidNumber(this.totalLitres) || this.totalLitres < 0) {
      errors.push('totalLitres must be a valid non-negative number');
    }

    if (!isValidNumber(this.totalKwh) || this.totalKwh < 0) {
      errors.push('totalKwh must be a valid non-negative number');
    }

    if (!isValidNumber(this.efficiency) || this.efficiency < 0) {
      errors.push('efficiency must be a valid non-negative number');
    }

    if (!Array.isArray(this.dailyConsumption)) {
      errors.push('dailyConsumption must be an array');
    } else {
      this.dailyConsumption.forEach((item, index) => {
        if (!item.date || !isValidDate(new Date(item.date))) {
          errors.push(`dailyConsumption[${index}].date must be a valid date`);
        }
        if (!isValidNumber(item.litres) || item.litres < 0) {
          errors.push(`dailyConsumption[${index}].litres must be a valid non-negative number`);
        }
        if (!isValidNumber(item.kwh) || item.kwh < 0) {
          errors.push(`dailyConsumption[${index}].kwh must be a valid non-negative number`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Live Energy Sources Data Model
 */
export class LiveEnergySourcesData {
  constructor(data = {}) {
    this.timestamp = data.timestamp || new Date();
    this.sources = {
      lt: {
        value: data.sources?.lt?.value || 0,
        percentage: data.sources?.lt?.percentage || 0,
      },
      dg: {
        value: data.sources?.dg?.value || 0,
        percentage: data.sources?.dg?.percentage || 0,
      },
      solar: {
        value: data.sources?.solar?.value || 0,
        percentage: data.sources?.solar?.percentage || 0,
      },
    };
    this.totalEnergy = data.totalEnergy || 0;
  }

  /**
   * Validates the live energy sources data
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!isValidDate(new Date(this.timestamp))) {
      errors.push('timestamp must be a valid date');
    }

    if (!isValidNumber(this.totalEnergy) || this.totalEnergy < 0) {
      errors.push('totalEnergy must be a valid non-negative number');
    }

    // Validate each energy source
    const sources = ['lt', 'dg', 'solar'];
    sources.forEach((source) => {
      const sourceData = this.sources[source];
      if (!isValidNumber(sourceData.value) || sourceData.value < 0) {
        errors.push(`sources.${source}.value must be a valid non-negative number`);
      }
      if (!isValidNumber(sourceData.percentage) || sourceData.percentage < 0 || sourceData.percentage > 100) {
        errors.push(`sources.${source}.percentage must be a valid number between 0 and 100`);
      }
    });

    // Validate that percentages sum to approximately 100%
    const totalPercentage = this.sources.lt.percentage + this.sources.dg.percentage + this.sources.solar.percentage;
    if (Math.abs(totalPercentage - 100) > 0.1 && totalPercentage > 0) {
      errors.push('source percentages should sum to approximately 100%');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * MTD Analysis Data Model
 */
export class MTDAnalysisData {
  constructor(data = {}) {
    this.meterReadings = {
      ht: data.meterReadings?.ht || 0,
      lt: data.meterReadings?.lt || 0,
      transformerLoss: data.meterReadings?.transformerLoss || 0,
    };
    this.sourceBreakdown = {
      lt: data.sourceBreakdown?.lt || 0,
      dg: data.sourceBreakdown?.dg || 0,
      solar: data.sourceBreakdown?.solar || 0,
    };
  }

  /**
   * Validates the MTD analysis data
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    // Validate meter readings
    if (!isValidNumber(this.meterReadings.ht) || this.meterReadings.ht < 0) {
      errors.push('meterReadings.ht must be a valid non-negative number');
    }

    if (!isValidNumber(this.meterReadings.lt) || this.meterReadings.lt < 0) {
      errors.push('meterReadings.lt must be a valid non-negative number');
    }

    if (!isValidNumber(this.meterReadings.transformerLoss)) {
      errors.push('meterReadings.transformerLoss must be a valid number');
    }

    // Validate that HT >= LT (transformer loss cannot be negative in normal operation)
    if (this.meterReadings.ht < this.meterReadings.lt) {
      errors.push('HT meter reading should be greater than or equal to LT meter reading');
    }

    // Validate source breakdown
    const sources = ['lt', 'dg', 'solar'];
    sources.forEach((source) => {
      if (!isValidNumber(this.sourceBreakdown[source]) || this.sourceBreakdown[source] < 0) {
        errors.push(`sourceBreakdown.${source} must be a valid non-negative number`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * YTD Historical Data Model
 */
export class YTDHistoricalData {
  constructor(data = {}) {
    this.year = data.year || new Date().getFullYear();
    this.monthlyData = data.monthlyData || [];
  }

  /**
   * Validates the YTD historical data
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    if (!isValidNumber(this.year) || this.year < 2000 || this.year > 3000) {
      errors.push('year must be a valid year between 2000 and 3000');
    }

    if (!Array.isArray(this.monthlyData)) {
      errors.push('monthlyData must be an array');
    } else {
      this.monthlyData.forEach((monthData, index) => {
        if (!isValidNumber(monthData.month) || monthData.month < 1 || monthData.month > 12) {
          errors.push(`monthlyData[${index}].month must be a valid month (1-12)`);
        }

        if (!isValidString(monthData.monthName)) {
          errors.push(`monthlyData[${index}].monthName must be a valid string`);
        }

        // Validate meter readings
        const meterReadings = monthData.meterReadings || {};
        if (!isValidNumber(meterReadings.ht) || meterReadings.ht < 0) {
          errors.push(`monthlyData[${index}].meterReadings.ht must be a valid non-negative number`);
        }

        if (!isValidNumber(meterReadings.lt) || meterReadings.lt < 0) {
          errors.push(`monthlyData[${index}].meterReadings.lt must be a valid non-negative number`);
        }

        if (!isValidNumber(meterReadings.transformerLoss)) {
          errors.push(`monthlyData[${index}].meterReadings.transformerLoss must be a valid number`);
        }

        // Validate sources
        const sources = monthData.sources || {};
        const sourceTypes = ['lt', 'dg', 'solar'];
        sourceTypes.forEach((source) => {
          if (!isValidNumber(sources[source]) || sources[source] < 0) {
            errors.push(`monthlyData[${index}].sources.${source} must be a valid non-negative number`);
          }
        });
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Complete Dashboard API Response Data Model
 */
export class DashboardApiResponse {
  constructor(data = {}) {
    this.mtd = {
      billing: new MTDBillingData(data.mtd?.billing),
      diesel: new DieselConsumptionData(data.mtd?.diesel),
      analysis: new MTDAnalysisData(data.mtd?.analysis),
    };
    this.live = new LiveEnergySourcesData(data.live);
    this.ytd = new YTDHistoricalData(data.ytd);
  }

  /**
   * Validates the complete dashboard API response
   * @returns {Object} - Validation result with isValid and errors
   */
  validate() {
    const errors = [];

    // Validate MTD data
    const mtdBillingValidation = this.mtd.billing.validate();
    if (!mtdBillingValidation.isValid) {
      errors.push(...mtdBillingValidation.errors.map((err) => `mtd.billing: ${err}`));
    }

    const mtdDieselValidation = this.mtd.diesel.validate();
    if (!mtdDieselValidation.isValid) {
      errors.push(...mtdDieselValidation.errors.map((err) => `mtd.diesel: ${err}`));
    }

    const mtdAnalysisValidation = this.mtd.analysis.validate();
    if (!mtdAnalysisValidation.isValid) {
      errors.push(...mtdAnalysisValidation.errors.map((err) => `mtd.analysis: ${err}`));
    }

    // Validate live data
    const liveValidation = this.live.validate();
    if (!liveValidation.isValid) {
      errors.push(...liveValidation.errors.map((err) => `live: ${err}`));
    }

    // Validate YTD data
    const ytdValidation = this.ytd.validate();
    if (!ytdValidation.isValid) {
      errors.push(...ytdValidation.errors.map((err) => `ytd: ${err}`));
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

/**
 * Factory function to create a validated dashboard response
 * @param {Object} rawData - Raw API response data
 * @returns {Object} - Object with dashboardData and validation result
 */
export const createDashboardResponse = (rawData) => {
  const dashboardData = new DashboardApiResponse(rawData);
  const validation = dashboardData.validate();

  return {
    dashboardData,
    validation,
    isValid: validation.isValid,
  };
};

// Export all models for easy importing
export default {
  MTDBillingData,
  DieselConsumptionData,
  LiveEnergySourcesData,
  MTDAnalysisData,
  YTDHistoricalData,
  DashboardApiResponse,
  createDashboardResponse,
  isValidNumber,
  isValidDate,
  isValidString,
};
