import axios from 'axios';
import { createDashboardResponse } from '../models';
import dashboardDummyData from '../assets/dummy/dashboardData.json';
import { getUrlParam } from '../utils/urlParams';

/**
 * Energy API Service - REAL API MODE
 *
 * Now using real API integration with enhanced comparison data support
 * Includes retry mechanism, error handling, and data transformation
 */
class EnergyApiService {
  constructor() {
    this.client = axios.create({
      baseURL: process.env.VUE_APP_API_BASE_URL || '', // Empty baseURL to use proxy configuration
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // API Configuration
    this.useDummyData = process.env.VUE_APP_USE_DUMMY_DATA === 'true';

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add timestamp to prevent caching
        config.params = {
          ...config.params,
          _t: Date.now(),
        };

        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      },
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API Response: ${response.status} ${response.config.url}`);
        return response.data;
      },
      (error) => {
        console.error('API Response Error:', error);
        return Promise.reject(this.handleApiError(error));
      },
    );

    // Retry configuration
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 second
  }

  getRuntimeContext(rootState = {}) {
    return {
      sessionId: rootState.auth?.sessionId || getUrlParam('sessionid') || '',
    };
  }

  /**
   * Fetch all dashboard data.
   * @returns {Promise<Object>} Complete dashboard data with validation
   */
  async getDashboardData(rootState) {
    return this.useDummyData ? this.getDummyDashboardData() : this.getRealDashboardData(rootState);
  }

  /**
   * Fetch all dashboard data from the local dummy response.
   * @returns {Promise<Object>} Complete dashboard data with validation
   */
  async getDummyDashboardData() {
    try {
      console.log('Using dummy dashboard data from src/assets/dummy/dashboardData.json...');

      await this.delay(300);

      const parsedData = this.parseApiResponse(dashboardDummyData);
      const dashboardData = this.transformToDashboardFormat(parsedData);

      console.log('Dummy data - Parsed data:', parsedData);
      console.log('Dummy data - Transformed dashboard data:', dashboardData);
      console.log('Dummy data - YTD data structure:', dashboardData.ytd?.monthlyData);

      const { dashboardData: validatedData, validation, isValid } = createDashboardResponse(dashboardData);

      if (!isValid) {
        console.warn('Dummy data validation warnings:', validation.errors);
      }

      console.log('Dummy dashboard data:', validatedData);

      return {
        data: validatedData,
        validation,
        isValid,
        timestamp: new Date(),
        rawData: parsedData,
        source: 'dummy',
      };
    } catch (error) {
      console.error('Error with dummy dashboard data:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * Fetch all dashboard data from the real API.
   * @returns {Promise<Object>} Complete dashboard data with validation
   */
  async getRealDashboardData(rootState) {
    try {
      console.log('Fetching data from real API...');

      const dateRanges = this.calculateDateRanges();
      const { sessionId } = this.getRuntimeContext(rootState);
      const endpoint = '/server/executereport/cumulativeemsreport';
      const params = {
        all: false,
      };
      const headers = sessionId ? { sessionId } : {};
      const payload = {
        startdate: dateRanges.dayStart,
        enddate: dateRanges.dayEnd,
        startmonthdate: dateRanges.monthStart,
        endmonthdate: dateRanges.monthEnd,
        startyeardate: dateRanges.yearStart,
        endyeardate: dateRanges.yearEnd,
        startbilldate: dateRanges.billStart,
        endbilldate: dateRanges.billEnd,
        siteid: rootState.user?.activeSite || getUrlParam('siteid') || '',
      };

      console.log('API Request:', { endpoint, params, payload });

      const response = await this.executeWithRetry(() => this.client.post(endpoint, payload, {
        params,
        headers,
      }));

      return this.buildDashboardResponse(response, 'api');
    } catch (error) {
      console.error('Error with real API:', error);
      throw this.handleApiError(error);
    }
  }

  buildDashboardResponse(response, source = 'api') {
    const parsedData = this.parseApiResponse(response);
    const dashboardData = this.transformToDashboardFormat(parsedData);

    console.log('Real API - Parsed data:', parsedData);
    console.log('Real API - Transformed dashboard data:', dashboardData);
    console.log('Real API - YTD data structure:', dashboardData.ytd?.monthlyData);

    const { dashboardData: validatedData, validation, isValid } = createDashboardResponse(dashboardData);

    if (!isValid) {
      console.warn('API Response validation warnings:', validation.errors);
    }

    console.log('Real API dashboard data:', validatedData);

    return {
      data: validatedData,
      validation,
      isValid,
      timestamp: new Date(),
      rawData: parsedData,
      source,
    };
  }

  /**
   * Enhanced mock data with comparison fields for testing
   * @returns {Promise<Object>} Enhanced mock dashboard data
   */
  async getEnhancedMockData() {
    try {
      console.log('Using enhanced mock data with comparison fields...');

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 300));

      // Enhanced mock API response with comparison fields
      const mockApiResponse = {
        reportData: JSON.stringify({
          cols: [
            { name: 'reporttype', type: 'string', description: 'Report Type' },
            { name: 'dg', type: 'number', description: 'DG kWh' },
            { name: 'lt', type: 'number', description: 'LT kWh' },
            { name: 'ht', type: 'number', description: 'HT kWh' },
            { name: 'tranformerloss', type: 'number', description: 'Transformer Loss' },
            { name: 'solar', type: 'number', description: 'Solar kWh' },
          ],
          reportData: {
            daily: {
              reporttype: 'daily',
              dg: 420.0,
              lt: 850.0,
              ht: 900.0,
              tranformerloss: 50.0,
              solar: 580.0,
            },
            mtd: {
              reporttype: 'Month',
              dg: 4174.59,
              lt: 13590.53,
              ht: 13792.47,
              tranformerloss: 201.94,
              solar: 2200.0,
              kwhRate: 157.0,
              kvaRate: 13200.0,
              kvaDemand: 950,
              serviceCharges: 16769.0,
              vatRate: 18.0,
              reaRate: 3.0,
              ewuraRate: 1.0,
              runhour: 240,
              dgEfficiency: 4.2,
              // NEW FIELDS FOR COMPARISONS:
              billAmount: 2500000.50,
              billingPeriod: 'January 2026',
              currency: 'TZS',
              totalLitres: 993.45, // 4174.59 / 4.2
              dieselCost: 2781660.0,
              fuelRate: 2800.0,
            },
            live: {
              timestamp: new Date().toISOString(),
              sources: {
                lt: { value: 850.0, percentage: 45.9 },
                dg: { value: 420.0, percentage: 22.7 },
                solar: { value: 580.0, percentage: 31.4 },
              },
              totalEnergy: 1850.0,
            },
            ytd: [
              {
                month: 1,
                year: 2026,
                monthName: 'January',
                lt: 295007.0,
                dg: 24057.0,
                ht: 300025.0,
                solar: 15000,
                tranformerloss: 5018.0,
                dieselLitres: 6014.25,
                dieselCost: 16839900.0,
                billAmount: 4710392.50,
              },
              {
                month: 2,
                year: 2026,
                monthName: 'February',
                lt: 268223.0,
                dg: 18000.0,
                ht: 272957.0,
                solar: 12000,
                tranformerloss: 4734.0,
                dieselLitres: 4500.0,
                dieselCost: 12600000.0,
                billAmount: 4285000.0,
              },
              {
                month: 3,
                year: 2026,
                monthName: 'March',
                lt: 11739.0,
                dg: 8000.0,
                ht: 12368.0,
                solar: 5000,
                tranformerloss: 629.0,
                dieselLitres: 2000.0,
                dieselCost: 5600000.0,
                billAmount: 1941776.0,
              },
              {
                month: 4,
                year: 2026,
                monthName: 'April',
                lt: 302602.0,
                dg: 22000.0,
                ht: 308102.0,
                solar: 18000,
                tranformerloss: 5500.0,
                dieselLitres: 5500.0,
                dieselCost: 15400000.0,
                billAmount: 4837200.0,
              },
              {
                month: 5,
                year: 2026,
                monthName: 'May',
                lt: 176963.0,
                dg: 6731.0,
                ht: 180032.0,
                solar: 14000,
                tranformerloss: 3069.0,
                dieselLitres: 1682.75,
                dieselCost: 4711700.0,
                billAmount: 2825032.0,
              },
              {
                month: 6,
                year: 2026,
                monthName: 'June',
                lt: 200262.0,
                dg: 18914.0,
                ht: 203917.0,
                solar: 16000,
                tranformerloss: 3655.0,
                dieselLitres: 4728.5,
                dieselCost: 13239800.0,
                billAmount: 3201567.0,
              },
              {
                month: 7,
                year: 2026,
                monthName: 'July',
                lt: 237090.0,
                dg: 6460.0,
                ht: 241372.0,
                solar: 13000,
                tranformerloss: 4282.0,
                dieselLitres: 1615.0,
                dieselCost: 4522000.0,
                billAmount: 3789532.0,
              },
              {
                month: 8,
                year: 2026,
                monthName: 'August',
                lt: 318340.0,
                dg: 6280.0,
                ht: 324056.0,
                solar: 19000,
                tranformerloss: 5716.0,
                dieselLitres: 1570.0,
                dieselCost: 4396000.0,
                billAmount: 5088880.0,
              },
              {
                month: 9,
                year: 2026,
                monthName: 'September',
                lt: 270507.0,
                dg: 8169.0,
                ht: 275332.0,
                solar: 17000,
                tranformerloss: 4825.0,
                dieselLitres: 2042.25,
                dieselCost: 5718300.0,
                billAmount: 4325208.0,
              },
              {
                month: 10,
                year: 2026,
                monthName: 'October',
                lt: 447572.0,
                dg: 27310.0,
                ht: 453009.0,
                solar: 21000,
                tranformerloss: 5437.0,
                dieselLitres: 6827.5,
                dieselCost: 19117000.0,
                billAmount: 7112641.0,
              },
              {
                month: 11,
                year: 2026,
                monthName: 'November',
                lt: 320000.0,
                dg: 15000.0,
                ht: 325000.0,
                solar: 18500,
                tranformerloss: 5000.0,
                dieselLitres: 3750.0,
                dieselCost: 10500000.0,
                billAmount: 5100000.0,
              },
              {
                month: 12,
                year: 2025,
                monthName: 'December',
                lt: 280000.0,
                dg: 12000.0,
                ht: 285000.0,
                solar: 16000,
                tranformerloss: 5000.0,
                dieselLitres: 3000.0,
                dieselCost: 8400000.0,
                billAmount: 4470000.0,
              },
            ],
          },
        }),
      };

      // Parse the nested JSON response
      const parsedData = this.parseApiResponse(mockApiResponse);

      // Transform to our dashboard format
      const dashboardData = this.transformToDashboardFormat(parsedData);

      // Validate the response using our data models
      const { dashboardData: validatedData, validation, isValid } = createDashboardResponse(dashboardData);

      if (!isValid) {
        console.warn('Enhanced mock data validation warnings:', validation.errors);
      }

      console.log('Enhanced mock dashboard data with comparisons:', validatedData);

      return {
        data: validatedData,
        validation,
        isValid,
        timestamp: new Date(),
        rawData: parsedData,
      };
    } catch (error) {
      console.error('Error with enhanced mock data:', error);
      throw this.handleApiError(error);
    }
  }

  /**
   * Parse the nested JSON response from the API
   * @param {Object} response - Raw API response
   * @returns {Object} Parsed data
   */
  parseApiResponse(response) {
    try {
      // The API returns reportData as a JSON string that needs to be parsed
      if (response.reportData && typeof response.reportData === 'string') {
        return this.parseReportDataString(response.reportData);
      }
      return response.reportData || response;
    } catch (error) {
      console.error('Failed to parse API response:', error);
      throw new Error('Invalid API response format');
    }
  }

  parseReportDataString(reportData) {
    try {
      return JSON.parse(reportData);
    } catch (error) {
      const sanitizedReportData = reportData.replace(/:\s*\$[A-Za-z_][\w.]*/g, ': 0');
      console.warn('API reportData contains unresolved template values. Falling back to 0 for those fields.', error);
      return JSON.parse(sanitizedReportData);
    }
  }

  /**
   * Transform API data to our dashboard format
   * @param {Object} apiData - Parsed API data
   * @returns {Object} Dashboard formatted data
   */
  transformToDashboardFormat(apiData) {
    const { reportData } = apiData;

    if (!reportData) {
      throw new Error('No report data found in API response');
    }

    const {
      daily, mtd, live, ytd,
    } = reportData;

    // Transform MTD data
    const mtdData = {
      billing: {
        billAmount: mtd.billAmount || this.calculateBillAmount(mtd),
        billingPeriod: mtd.billingPeriod || this.getCurrentBillingPeriod(),
        htMeterReading: mtd.ht || 0,
        currency: mtd.currency || '',
      },
      diesel: {
        totalLitres: mtd.totalLitres || this.calculateDieselLitres(mtd),
        totalKwh: mtd.dg || 0,
        efficiency: mtd.dgEfficiency || this.calculateEfficiencyFromData(mtd),
        dailyConsumption: [], // Would need additional API call for daily breakdown
      },
      analysis: {
        meterReadings: {
          ht: mtd.ht || 0,
          lt: mtd.lt || 0,
          transformerLoss: mtd.tranformerloss || 0,
        },
        sourceBreakdown: {
          lt: mtd.lt || 0,
          dg: mtd.dg || 0,
          solar: mtd.solar || 0,
        },
      },
    };

    // Transform Live data (use provided live data or daily data as proxy)
    const liveData = live || {
      timestamp: new Date().toISOString(),
      sources: {
        lt: {
          value: daily.lt || 0,
          percentage: this.calculatePercentage(daily.lt, daily.lt + daily.dg + daily.solar),
        },
        dg: {
          value: daily.dg || 0,
          percentage: this.calculatePercentage(daily.dg, daily.lt + daily.dg + daily.solar),
        },
        solar: {
          value: daily.solar || 0,
          percentage: this.calculatePercentage(daily.solar, daily.lt + daily.dg + daily.solar),
        },
      },
      totalEnergy: (daily.lt || 0) + (daily.dg || 0) + (daily.solar || 0),
    };

    // Transform YTD data
    const ytdData = {
      year: new Date().getFullYear(),
      monthlyData: this.transformYtdData(ytd, mtd.currency),
    };

    return {
      mtd: mtdData,
      live: liveData,
      ytd: ytdData,
    };
  }

  /**
   * Transform YTD data to monthly format with comparison fields
   * @param {Array} ytdArray - YTD data array from API
   * @returns {Array} Transformed monthly data
   */
  transformYtdData(ytdArray, currency = '') {
    if (!Array.isArray(ytdArray)) return [];

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];

    return ytdArray.map((monthData) => {
      const fallbackConsumption = monthData.actualBillKwh || 0;
      const lt = monthData.lt || fallbackConsumption;
      const ht = monthData.ht || lt;
      const year = monthData.year && monthData.year >= 2000
        ? monthData.year
        : new Date().getFullYear();

      return {
        month: monthData.month,
        monthName: monthData.monthName || monthNames[monthData.month - 1] || `Month ${monthData.month}`,
        year,
        meterReadings: {
          ht,
          lt,
          transformerLoss: monthData.tranformerloss || Math.max(0, ht - lt),
        },
        sources: {
          lt,
          dg: monthData.dg || 0,
          solar: monthData.solar || 0,
        },
        // NEW COMPARISON FIELDS:
        billAmount: monthData.billAmount || 0,
        currency: monthData.currency || currency || '',
        dieselLitres: monthData.dieselLitres || 0,
        dieselCost: monthData.dieselCost || 0,
      };
    }).sort((a, b) => {
      const dateA = new Date(a.year, a.month - 1);
      const dateB = new Date(b.year, b.month - 1);
      return dateA - dateB;
    });
  }

  /**
   * Calculate bill amount from MTD data
   * @param {Object} mtd - MTD data from API
   * @returns {number} Calculated bill amount
   */
  calculateBillAmount(mtd) {
    // Check if billing data is already provided in the API response
    if (mtd.billAmount) {
      return mtd.billAmount;
    }

    // Use provided rates or defaults
    const kwhRate = mtd.kwhRate || 157.0;
    const kvaRate = mtd.kvaRate || 13200.0;
    const kvaDemand = mtd.kvaDemand || 950;
    const serviceCharges = mtd.serviceCharges || 16769.0;
    const vatRate = mtd.vatRate || 18.0;
    const reaRate = mtd.reaRate || 3.0;
    const ewuraRate = mtd.ewuraRate || 1.0;

    // Calculate bill components
    const energyCharges = (mtd.ht || 0) * kwhRate;
    const demandCharges = kvaDemand * kvaRate;
    const subtotal = energyCharges + demandCharges + serviceCharges;
    const vat = subtotal * (vatRate / 100);
    const rea = subtotal * (reaRate / 100);
    const ewura = subtotal * (ewuraRate / 100);

    const totalBill = subtotal + vat + rea + ewura;

    return totalBill;
  }

  /**
   * Calculate diesel consumption in litres from kWh and efficiency
   * @param {Object} mtd - MTD data from API
   * @returns {number} Diesel consumption in litres
   */
  calculateDieselLitres(mtd) {
    const dgKwh = mtd.dg || 0;
    const efficiency = mtd.dgEfficiency || 4.0; // Default 4 kWh per litre

    if (efficiency > 0) {
      return dgKwh / efficiency;
    }
    return 0;
  }

  /**
   * Calculate diesel efficiency from kWh and litres when efficiency is not provided
   * @param {Object} mtd - MTD data from API
   * @returns {number} Calculated efficiency in kWh/L
   */
  calculateEfficiencyFromData(mtd) {
    const dgKwh = mtd.dg || 0;
    const runHours = mtd.runhour || 0;

    // If we have run hours, estimate litres based on typical consumption
    if (runHours > 0 && dgKwh > 0) {
      // Typical diesel generator consumes ~0.25L per kWh
      const estimatedLitres = dgKwh * 0.25;
      return estimatedLitres > 0 ? dgKwh / estimatedLitres : 4.0; // Default to 4.0 kWh/L
    }

    // Default efficiency if no data available
    return 4.0;
  }

  /**
   * Get current billing period string
   * @returns {string} Billing period description
   */
  getCurrentBillingPeriod() {
    const now = new Date();
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    return `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
  }

  /**
   * Calculate percentage
   * @param {number} value - Value
   * @param {number} total - Total
   * @returns {number} Percentage
   */
  calculatePercentage(value, total) {
    if (total === 0) return 0;
    return (value / total) * 100;
  }

  /**
   * Calculate date ranges for API payload
   * @returns {Object} Date ranges in YYYYMMDD format
   */
  calculateDateRanges() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);

    // Day range: yesterday to today
    const dayStart = this.formatDateAsYYYYMMDD(yesterday);
    const dayEnd = this.formatDateAsYYYYMMDD(today);

    // Month range: previous month end to yesterday
    const monthStart = this.formatDateAsYYYYMMDD(new Date(now.getFullYear(), now.getMonth(), 0));
    const monthEnd = this.formatDateAsYYYYMMDD(yesterday);

    // Year range: same month end from previous year to yesterday
    const yearStart = this.formatDateAsYYYYMMDD(new Date(now.getFullYear() - 1, now.getMonth() + 1, 0));
    const yearEnd = monthEnd;

    // Bill range: previous month end to current month end
    const billStart = monthStart;
    const billEnd = this.formatDateAsYYYYMMDD(new Date(now.getFullYear(), now.getMonth() + 1, 0));

    return {
      dayStart,
      dayEnd,
      monthStart,
      monthEnd,
      yearStart,
      yearEnd,
      billStart,
      billEnd,
    };
  }

  formatDateAsYYYYMMDD(date) {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return Number(`${year}${month}${day}`);
  }

  /**
   * Execute API call with retry mechanism
   * @param {Function} apiCall - The API call function to execute
   * @param {number} attempt - Current attempt number
   * @returns {Promise} - API response
   */
  async executeWithRetry(apiCall, attempt = 1) {
    try {
      return await apiCall();
    } catch (error) {
      if (attempt < this.maxRetries && this.shouldRetry(error)) {
        console.log(`API call failed, retrying... (${attempt}/${this.maxRetries})`);
        await this.delay(this.retryDelay * attempt); // Exponential backoff
        return this.executeWithRetry(apiCall, attempt + 1);
      }
      throw error;
    }
  }

  /**
   * Determine if an error should trigger a retry
   * @param {Error} error - The error object
   * @returns {boolean} - True if should retry
   */
  shouldRetry(error) {
    // Retry on network errors or 5xx server errors
    if (!error.response) {
      return true; // Network error
    }

    const { status } = error.response;
    return status >= 500 || status === 408 || status === 429; // Server errors, timeout, rate limit
  }

  /**
   * Delay function for retry mechanism
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} - Promise that resolves after delay
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Refresh dashboard data (alias for getDashboardData)
   * @returns {Promise<Object>} Updated dashboard data
   */
  async refreshData(rootState) {
    return this.getDashboardData(rootState);
  }

  /**
   * Handle API errors with detailed error information
   * @param {Error} error - The error object
   * @returns {Object} Formatted error object
   */
  handleApiError(error) {
    const timestamp = new Date();

    if (error.response) {
      // Server responded with error status
      const errorData = {
        type: 'api_error',
        status: error.response.status,
        statusText: error.response.statusText,
        message: error.response.data?.message || this.getStatusMessage(error.response.status),
        data: error.response.data,
        timestamp,
        url: error.config?.url,
        method: error.config?.method?.toUpperCase(),
      };

      console.error('API Error:', errorData);
      return errorData;
    } if (error.request) {
      // Network error - no response received
      const errorData = {
        type: 'network_error',
        message: 'Network connection failed - please check your internet connection',
        timestamp,
        url: error.config?.url,
        method: error.config?.method?.toUpperCase(),
        originalError: error.message,
      };

      console.error('Network Error:', errorData);
      return errorData;
    }
    // Other error (request setup, etc.)
    const errorData = {
      type: 'unknown_error',
      message: error.message || 'An unknown error occurred',
      timestamp,
      originalError: error,
    };

    console.error('Unknown Error:', errorData);
    return errorData;
  }

  /**
   * Get user-friendly message for HTTP status codes
   * @param {number} status - HTTP status code
   * @returns {string} - User-friendly message
   */
  getStatusMessage(status) {
    const statusMessages = {
      400: 'Bad request - please check your input',
      401: 'Unauthorized - please check your credentials',
      403: 'Forbidden - you do not have permission to access this resource',
      404: 'Data not found - the requested resource could not be found',
      408: 'Request timeout - the server took too long to respond',
      429: 'Too many requests - please wait before trying again',
      500: 'Internal server error - please try again later',
      502: 'Bad gateway - server is temporarily unavailable',
      503: 'Service unavailable - server is temporarily down',
      504: 'Gateway timeout - server took too long to respond',
    };

    return statusMessages[status] || `HTTP Error ${status}`;
  }
}

export default new EnergyApiService();
