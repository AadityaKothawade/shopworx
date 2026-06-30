/**
 * API Service Layer for Electricity Billing System
 * Automatically switches between Mock and Real API based on environment variables
 */

import {
  RateMaster,
  BillingRecord,
  ConsumptionData,
  CostCategory,
  RateType,
  ValidationUtils,
} from '../types';
import appConfig from '../config/appConfig';

// Check if we should use real API
const USE_REAL_API = appConfig.isRealApiEnabled();
const USE_MOCK_DATA = appConfig.isMockDataEnabled();

console.log(`🔧 API Service Loading - Real API: ${USE_REAL_API}, Mock Data: ${USE_MOCK_DATA}`);

// Local storage keys
const STORAGE_KEYS = {
  RATES: 'electricity_billing_rates',
  BILLING_RECORDS: 'electricity_billing_records',
  CONSUMPTION_DATA: 'electricity_billing_consumption',
};

/**
 * Local Storage Utility
 * Handles persistence of data to browser local storage
 */
class LocalStorageService {
  /**
   * Saves data to local storage
   * @param {string} key - Storage key
   * @param {any} data - Data to store
   */
  static save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      throw new Error('Failed to save data to local storage');
    }
  }

  /**
   * Loads data from local storage
   * @param {string} key - Storage key
   * @param {any} defaultValue - Default value if key doesn't exist
   * @returns {any} Loaded data or default value
   */
  static load(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return defaultValue;
    }
  }

  /**
   * Removes data from local storage
   * @param {string} key - Storage key
   */
  static remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  /**
   * Clears all application data from local storage
   */
  static clearAll() {
    Object.values(STORAGE_KEYS).forEach((key) => {
      this.remove(key);
    });
  }
}

/**
 * Mock Rate Master API Service
 * Handles CRUD operations for billing rates using localStorage
 */
class MockRateMasterService {
  /**
   * Initializes the service with default rates if none exist
   */
  static initialize() {
    const existingRates = this.getAllRates();
    if (existingRates.length === 0) {
      this.seedDefaultRates();
    }
  }

  /**
   * Seeds default rates for initial setup
   */
  static seedDefaultRates() {
    const defaultRates = [
      {
        id: '1',
        costCategory: CostCategory.KWH_FIXED_CHARGE,
        rate: 150.0,
        rateType: RateType.FIXED,
        effectiveFrom: '2024-01-01',
        effectiveTo: '2035-12-31',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        isActive: true,
      },
      {
        id: '2',
        costCategory: CostCategory.KVA_PER_UNIT_CHARGE,
        rate: 8000.0,
        rateType: RateType.FIXED,
        effectiveFrom: '2024-01-01',
        effectiveTo: '2035-12-31',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        isActive: true,
      },
      {
        id: '3',
        costCategory: CostCategory.SERVICE_CHARGE,
        rate: 50000.0,
        rateType: RateType.FIXED,
        effectiveFrom: '2024-01-01',
        effectiveTo: '2035-12-31',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        isActive: true,
      },
      {
        id: '4',
        costCategory: CostCategory.VAT,
        rate: 18.0,
        rateType: RateType.PERCENTAGE,
        effectiveFrom: '2024-01-01',
        effectiveTo: '2035-12-31',
        createdBy: 'system',
        createdAt: new Date().toISOString(),
        isActive: true,
      },
    ];

    LocalStorageService.save(STORAGE_KEYS.RATES, defaultRates);
  }

  /**
   * Gets all rates from storage
   * @returns {RateMaster[]} Array of rate master objects
   */
  static getAllRates() {
    const rates = LocalStorageService.load(STORAGE_KEYS.RATES, []);
    return rates.map((rate) => new RateMaster(rate));
  }

  /**
   * Gets a rate by ID
   * @param {string} id - Rate ID
   * @returns {RateMaster|null} Rate master object or null if not found
   */
  static getRateById(id) {
    const rates = this.getAllRates();
    return rates.find((rate) => rate.id === id) || null;
  }

  /**
   * Gets rates by cost category
   * @param {string} costCategory - Cost category to filter by
   * @returns {RateMaster[]} Array of matching rates
   */
  static getRatesByCategory(costCategory) {
    const rates = this.getAllRates();
    return rates.filter((rate) => rate.costCategory === costCategory);
  }

  /**
   * Gets the effective rate for a specific category and date
   * @param {string} costCategory - Cost category
   * @param {Date} date - Date to check effectiveness
   * @returns {RateMaster|null} Effective rate or null if none found
   */
  static getEffectiveRate(costCategory, date) {
    const rates = this.getRatesByCategory(costCategory);
    return rates.find((rate) => rate.isEffectiveForDate(date)) || null;
  }

  /**
   * Creates a new rate
   * @param {Object} rateData - Rate data
   * @returns {Promise<RateMaster>} Created rate
   */
  static async createRate(rateData) {
    // Generate new ID
    const existingRates = this.getAllRates();
    const newId = (Math.max(...existingRates.map((r) => parseInt(r.id) || 0), 0) + 1).toString();

    // Create rate object
    const newRate = new RateMaster({
      ...rateData,
      id: newId,
      createdAt: new Date().toISOString(),
    });

    // Save to storage
    existingRates.push(newRate);
    LocalStorageService.save(STORAGE_KEYS.RATES, existingRates);

    return newRate;
  }

  /**
   * Updates an existing rate
   * @param {string} id - Rate ID
   * @param {Object} updateData - Updated rate data
   * @returns {Promise<RateMaster>} Updated rate
   */
  static async updateRate(id, updateData) {
    const rates = this.getAllRates();
    const rateIndex = rates.findIndex((rate) => rate.id === id);

    if (rateIndex === -1) {
      throw new Error(`Rate with ID ${id} not found`);
    }

    // Create updated rate object
    const updatedRate = new RateMaster({
      ...rates[rateIndex],
      ...updateData,
      id, // Preserve original ID
    });

    // Update in storage
    rates[rateIndex] = updatedRate;
    LocalStorageService.save(STORAGE_KEYS.RATES, rates);

    return updatedRate;
  }

  /**
   * Deletes a rate (marks as inactive)
   * @param {string} id - Rate ID
   * @returns {Promise<boolean>} Success status
   */
  static async deleteRate(id) {
    const rates = this.getAllRates();
    const rateIndex = rates.findIndex((rate) => rate.id === id);

    if (rateIndex === -1) {
      throw new Error(`Rate with ID ${id} not found`);
    }

    // Mark as inactive instead of deleting
    rates[rateIndex].isActive = false;
    LocalStorageService.save(STORAGE_KEYS.RATES, rates);

    return true;
  }
}

/**
 * Mock Billing Records API Service
 * Handles CRUD operations for billing records using localStorage
 */
class MockBillingRecordsService {
  /**
   * Gets all billing records from storage
   * @returns {BillingRecord[]} Array of billing records
   */
  static getAllRecords() {
    const records = LocalStorageService.load(STORAGE_KEYS.BILLING_RECORDS, []);
    return records.map((record) => new BillingRecord(record));
  }

  /**
   * Gets a billing record by ID
   * @param {string} id - Record ID
   * @returns {BillingRecord|null} Billing record or null if not found
   */
  static getRecordById(id) {
    const records = this.getAllRecords();
    return records.find((record) => record.id === id) || null;
  }

  /**
   * Gets billing records within a date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {BillingRecord[]} Array of matching records
   */
  static getRecordsByDateRange(startDate, endDate) {
    const records = this.getAllRecords();
    return records.filter((record) => ValidationUtils.isDateInRange(record.billingPeriod.startDate, startDate, endDate)
             || ValidationUtils.isDateInRange(record.billingPeriod.endDate, startDate, endDate));
  }

  /**
   * Creates a new billing record
   * @param {Object} recordData - Billing record data
   * @returns {Promise<BillingRecord>} Created record
   */
  static async createRecord(recordData) {
    // Generate new ID
    const records = this.getAllRecords();
    const newId = (Math.max(...records.map((r) => parseInt(r.id) || 0), 0) + 1).toString();

    // Create record object
    const newRecord = new BillingRecord({
      ...recordData,
      id: newId,
      createdAt: new Date().toISOString(),
    });

    // Save to storage
    records.push(newRecord);
    LocalStorageService.save(STORAGE_KEYS.BILLING_RECORDS, records);

    return newRecord;
  }

  /**
   * Updates an existing billing record
   * @param {string} id - Record ID
   * @param {Object} updateData - Updated record data
   * @returns {Promise<BillingRecord>} Updated record
   */
  static async updateRecord(id, updateData) {
    const records = this.getAllRecords();
    const recordIndex = records.findIndex((record) => record.id === id);

    if (recordIndex === -1) {
      throw new Error(`Billing record with ID ${id} not found`);
    }

    // Create updated record
    const updatedRecord = new BillingRecord({
      ...records[recordIndex],
      ...updateData,
      id, // Preserve original ID
    });

    // Update in storage
    records[recordIndex] = updatedRecord;
    LocalStorageService.save(STORAGE_KEYS.BILLING_RECORDS, records);

    return updatedRecord;
  }
}

/**
 * Mock ShopWorx Integration Service
 * Simulates integration with ShopWorx for consumption data
 */
class MockShopWorxService {
  /**
   * Generates mock hourly consumption data for a date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<ConsumptionData>} Mock consumption data
   */
  static async getConsumptionData(startDate, endDate) {
    console.log('🚨 OLD MockShopWorxService.getConsumptionData() called - THIS SHOULD NOT HAPPEN!');
    console.log('📅 Date range:', startDate, 'to', endDate);
    return new Promise((resolve) => {
      // Simulate API delay
      setTimeout(() => {
        const mockData = this.generateMockConsumptionData(startDate, endDate);
        resolve(mockData);
      }, 500);
    });
  }

  /**
   * Generates realistic mock consumption data
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {ConsumptionData} Generated consumption data
   */
  static generateMockConsumptionData(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const hourlyReadings = [];

    // Base consumption pattern (higher during day, lower at night)
    const baseConsumption = 500; // kWh per hour base
    let currentMeterReading = 100000; // Starting meter reading

    // Generate hourly readings
    let current = new Date(start);
    const endTime = new Date(end);
    while (current <= endTime) {
      const hour = current.getHours();

      // Simulate consumption pattern (higher during business hours)
      let hourlyConsumption = baseConsumption;
      if (hour >= 8 && hour <= 18) {
        hourlyConsumption *= 1.5; // 50% higher during business hours
      } else if (hour >= 22 || hour <= 6) {
        hourlyConsumption *= 0.7; // 30% lower during night
      }

      // Add some randomness
      hourlyConsumption *= (0.8 + Math.random() * 0.4); // ±20% variation

      currentMeterReading += hourlyConsumption;

      hourlyReadings.push({
        timestamp: new Date(current),
        kwhValue: Math.round(hourlyConsumption),
        meterReading: Math.round(currentMeterReading),
      });

      current = new Date(current);
      current.setHours(current.getHours() + 1);
    }

    const totalConsumption = hourlyReadings.reduce((sum, reading) => sum + reading.kwhValue, 0);
    const initialReading = hourlyReadings[0]?.meterReading - hourlyReadings[0]?.kwhValue || 100000;
    const finalReading = hourlyReadings[hourlyReadings.length - 1]?.meterReading || initialReading;

    return new ConsumptionData({
      hourlyReadings,
      totalConsumption,
      initialReading,
      finalReading,
      billingPeriod: { startDate, endDate },
    });
  }

  /**
   * Simulates connection test to ShopWorx
   * @returns {Promise<boolean>} Connection status
   */
  static async testConnection() {
    return new Promise((resolve) => {
      // Simulate connection test with random success/failure
      setTimeout(() => {
        resolve(Math.random() > 0.1); // 90% success rate
      }, 1000);
    });
  }
}

/**
 * Mock Billing Calculation Service
 * Handles bill calculations using rates and consumption data
 */
class MockBillingCalculationService {
  /**
   * Calculates complete bill for given consumption and kVA data
   * @param {ConsumptionData} consumptionData - Consumption data
   * @param {number} kvaDemand - kVA demand
   * @param {Date} billingDate - Date for rate lookup
   * @returns {Promise<Object>} Calculated bill breakdown
   */
  static async calculateBill(consumptionData, kvaDemand, billingDate = new Date()) {
    try {
      // Get effective rates for billing date
      const rates = await this.getEffectiveRates(billingDate);

      // Calculate individual components
      const kwhCharges = this.calculateKwhCharges(consumptionData.totalConsumption, rates.kwhRate);
      const kvaCharges = this.calculateKvaCharges(kvaDemand, rates.kvaRate);
      const serviceCharges = rates.serviceRate ? rates.serviceRate.rate : 0;

      // Calculate base amount for regulatory charges
      const baseAmount = kwhCharges + kvaCharges + serviceCharges;

      // Calculate regulatory charges
      const vatAmount = this.calculatePercentageCharge(baseAmount, rates.vatRate);
      const reaAmount = this.calculatePercentageCharge(baseAmount, rates.reaRate);
      const ewuraAmount = this.calculatePercentageCharge(baseAmount, rates.ewuraRate);

      // Calculate total
      const totalCalculated = baseAmount + vatAmount + reaAmount + ewuraAmount;

      const calculatedCharges = {
        kwhCharges,
        kvaCharges,
        serviceCharges,
        vatAmount,
        reaAmount,
        ewuraAmount,
        totalCalculated,
      };

      const result = {
        calculatedCharges,
        ratesUsed: Object.values(rates).filter((rate) => rate && rate.id),
      };

      return result;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Gets effective rates for a specific date
   * @param {Date} date - Date to get rates for
   * @returns {Promise<Object>} Object containing all effective rates
   */
  static async getEffectiveRates(date) {
    const rates = {
      kwhRate: MockRateMasterService.getEffectiveRate(CostCategory.KWH_FIXED_CHARGE, date),
      kvaRate: MockRateMasterService.getEffectiveRate(CostCategory.KVA_PER_UNIT_CHARGE, date),
      serviceRate: MockRateMasterService.getEffectiveRate(CostCategory.SERVICE_CHARGE, date),
      vatRate: MockRateMasterService.getEffectiveRate(CostCategory.VAT, date),
      reaRate: MockRateMasterService.getEffectiveRate(CostCategory.REA, date),
      ewuraRate: MockRateMasterService.getEffectiveRate(CostCategory.EWURA, date),
    };

    // Check for missing critical rates
    if (!rates.kwhRate) {
      throw new Error('kWh fixed charge rate not found for the billing date');
    }

    return rates;
  }

  /**
   * Calculates kWh charges
   * @param {number} totalKwh - Total kWh consumption
   * @param {RateMaster} rate - kWh rate
   * @returns {number} Calculated kWh charges
   */
  static calculateKwhCharges(totalKwh, rate) {
    if (!rate) return 0;
    return totalKwh * rate.rate;
  }

  /**
   * Calculates kVA demand charges
   * @param {number} kvaDemand - kVA demand
   * @param {RateMaster} rate - kVA rate
   * @returns {number} Calculated kVA charges
   */
  static calculateKvaCharges(kvaDemand, rate) {
    if (!rate) return 0;
    return kvaDemand * rate.rate;
  }

  /**
   * Calculates percentage-based charges (VAT, REA, EWURA)
   * @param {number} baseAmount - Base amount to apply percentage to
   * @param {RateMaster} rate - Percentage rate
   * @returns {number} Calculated percentage charge
   */
  static calculatePercentageCharge(baseAmount, rate) {
    if (!rate) return 0;
    return (baseAmount * rate.rate) / 100;
  }
}

// Export the appropriate services based on configuration
export const RateMasterService = USE_REAL_API && !USE_MOCK_DATA
  ? null // Will be loaded dynamically from realApi.js
  : MockRateMasterService;

export const BillingRecordsService = USE_REAL_API && !USE_MOCK_DATA
  ? null // Will be loaded dynamically from realApi.js
  : MockBillingRecordsService;

export const ShopWorxService = USE_REAL_API && !USE_MOCK_DATA
  ? null // Will be loaded dynamically from realApi.js
  : MockShopWorxService;

export const BillingCalculationService = USE_REAL_API && !USE_MOCK_DATA
  ? null // Will be loaded dynamically from realApi.js
  : MockBillingCalculationService;

// Initialize mock services if using mock mode
if (!USE_REAL_API || USE_MOCK_DATA) {
  console.log('🗄️ Initializing Mock Services');
  MockRateMasterService.initialize();
}

// Export all services
export default {
  RateMasterService,
  BillingRecordsService,
  ShopWorxService,
  BillingCalculationService,
  LocalStorageService,
};
