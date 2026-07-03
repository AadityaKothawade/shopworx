/**
 * Service Layer Entry Point
 * Provides a unified interface that can switch between mock and real APIs
 */

// Import mock services (existing)
import {
  RateMasterService as MockRateMasterService,
  BillingRecordsService as MockBillingRecordsService,
  ShopWorxService as MockShopWorxService,
  BillingCalculationService as MockBillingCalculationService,
} from './api';

// Import real API services
import {
  CostCategoriesService as RealCostCategoriesService,
  RealBusinessHoursService,
  RealBillingAppConfigService,
  RealRateMasterService,
  RealBillingRecordsService,
  RealBillingCalculationService,
  RealShopWorxService,
} from './realApi';
import appConfig from '../config/appConfig';

const shouldUseRealApi = () => appConfig.isRealApiEnabled() && !appConfig.isMockDataEnabled();

/**
 * Unified API Service Interface
 * Automatically switches between mock and real implementations
 */
class UnifiedApiService {
  constructor() {
    this.configureFromAppConfig();
  }

  configureFromAppConfig() {
    if (shouldUseRealApi()) {
      console.log('UnifiedApiService: Initializing REAL API services');
      this.rateMasterService = RealRateMasterService;
      this.billingRecordsService = RealBillingRecordsService;
      this.shopWorxService = RealShopWorxService;
      this.billingCalculationService = RealBillingCalculationService;
      this.costCategoriesService = RealCostCategoriesService;
      this.businessHoursService = RealBusinessHoursService;
      this.billingAppConfigService = RealBillingAppConfigService;
      console.log('RateMasterService set to:', this.rateMasterService.name);
    } else {
      console.log('UnifiedApiService: Initializing MOCK API services');
      this.rateMasterService = MockRateMasterService;
      this.billingRecordsService = MockBillingRecordsService;
      this.shopWorxService = MockShopWorxService;
      this.billingCalculationService = MockBillingCalculationService;
      this.costCategoriesService = null; // Not available in mock mode
      this.businessHoursService = null; // Not available in mock mode
      this.billingAppConfigService = null; // Not available in mock mode
      console.log('RateMasterService set to:', this.rateMasterService.name);
    }
  }

  /**
   * Gets the current API mode
   * @returns {string} Current API mode
   */
  getApiMode() {
    return this.isRealApiEnabled() ? 'real' : 'mock';
  }

  /**
   * Checks if real API is enabled
   * @returns {boolean} True if real API is enabled
   */
  isRealApiEnabled() {
    return this.rateMasterService === RealRateMasterService
      && this.costCategoriesService === RealCostCategoriesService;
  }

  /**
   * Switches to real API mode (runtime switch)
   * @returns {void}
   */
  switchToRealApi() {
    this.rateMasterService = RealRateMasterService;
    this.billingRecordsService = RealBillingRecordsService;
    this.shopWorxService = RealShopWorxService;
    this.billingCalculationService = RealBillingCalculationService;
    this.costCategoriesService = RealCostCategoriesService;
    this.businessHoursService = RealBusinessHoursService;
    this.billingAppConfigService = RealBillingAppConfigService;
    console.log('Switched to Real API mode');
  }

  /**
   * Switches to mock API mode (runtime switch)
   * @returns {void}
   */
  switchToMockApi() {
    this.rateMasterService = MockRateMasterService;
    this.billingRecordsService = MockBillingRecordsService;
    this.shopWorxService = MockShopWorxService;
    this.billingCalculationService = MockBillingCalculationService;
    this.costCategoriesService = null;
    this.businessHoursService = null;
    this.billingAppConfigService = null;
    console.log('Switched to Mock API mode');
  }

  /**
   * Tests API connectivity
   * @returns {Promise<Object>} Connection test results
   */
  async testConnectivity() {
    const results = {
      mode: this.getApiMode(),
      shopWorx: false,
      database: false,
      timestamp: new Date().toISOString(),
    };

    try {
      // Test ShopWorx connection
      results.shopWorx = await this.shopWorxService.testConnection();
    } catch (error) {
      console.error('ShopWorx connectivity test failed:', error);
      results.shopWorxError = error.message;
    }

    try {
      // Test database connection by fetching rates
      const rates = await this.rateMasterService.getAllRates();
      results.database = Array.isArray(rates);
    } catch (error) {
      console.error('Database connectivity test failed:', error);
      results.databaseError = error.message;
    }

    return results;
  }
}

// Create singleton instance
const apiService = new UnifiedApiService();

const serviceProxy = (getService) => new Proxy({}, {
  get(_, property) {
    const service = getService();
    return service ? service[property] : undefined;
  },
});

// Export individual services for direct access
export const RateMasterService = serviceProxy(() => apiService.rateMasterService);
export const BillingRecordsService = serviceProxy(() => apiService.billingRecordsService);
export const ShopWorxService = serviceProxy(() => apiService.shopWorxService);
export const BillingCalculationService = serviceProxy(() => apiService.billingCalculationService);
export const CostCategoriesService = serviceProxy(() => apiService.costCategoriesService);
export const BusinessHoursService = serviceProxy(() => apiService.businessHoursService);
export const BillingAppConfigService = serviceProxy(() => apiService.billingAppConfigService);

export const refreshApiServices = () => {
  apiService.configureFromAppConfig();
};

// Debug: Log which service is being exported
console.log('ShopWorxService export:', ShopWorxService?.name || 'undefined');
console.log('ShopWorxService.getConsumptionData:', typeof ShopWorxService?.getConsumptionData);

// Export unified service
export const ApiService = apiService;

// Export service classes for advanced usage
export {
  MockRateMasterService,
  MockBillingRecordsService,
  MockShopWorxService,
  MockBillingCalculationService,
  RealRateMasterService,
  RealBillingRecordsService,
  RealShopWorxService,
  RealBillingCalculationService,
  RealCostCategoriesService,
  RealBusinessHoursService,
  RealBillingAppConfigService,
};

// Default export
export default {
  ApiService,
  RateMasterService,
  BillingRecordsService,
  ShopWorxService,
  BillingCalculationService,
  CostCategoriesService,
  BusinessHoursService,
  BillingAppConfigService,

  // Utility functions
  switchToRealApi: () => apiService.switchToRealApi(),
  switchToMockApi: () => apiService.switchToMockApi(),
  testConnectivity: () => apiService.testConnectivity(),
  getApiMode: () => apiService.getApiMode(),
  isRealApiEnabled: () => apiService.isRealApiEnabled(),
};
