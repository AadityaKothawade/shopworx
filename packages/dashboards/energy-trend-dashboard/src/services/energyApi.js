import { createDashboardResponse } from '../models';

/**
 * Energy dashboard data service.
 */
class EnergyApiService {
  buildDashboardResponse(response, source = 'api') {
    const parsedData = this.parseApiResponse(response);
    const dashboardData = this.transformToDashboardFormat(parsedData);

    const { dashboardData: validatedData, validation, isValid } = createDashboardResponse(dashboardData);

    if (!isValid) {
      console.warn('API Response validation warnings:', validation.errors);
    }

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
        dailyConsumption: [],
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
        billAmount: monthData.billAmount || 0,
        billSource: monthData.billSource,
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
        console.warn(`API call failed, retrying... (${attempt}/${this.maxRetries})`);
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
