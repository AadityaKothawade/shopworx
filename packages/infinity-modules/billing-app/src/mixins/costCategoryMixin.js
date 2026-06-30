/**
 * Cost Category Mixin
 * Provides dynamic cost category management for components
 */

import { CostCategoriesService } from '../services';
import { CostCategory } from '../types';

let cachedCostCategories = null;
let cachedCostCategoriesError = null;
let cachedCostCategoriesPromise = null;

export default {
  data() {
    return {
      costCategories: [],
      costCategoriesLoading: false,
      costCategoriesError: null,
    };
  },

  computed: {
    /**
     * Cost category options formatted for v-select
     * Falls back to hardcoded values if API fails
     */
    costCategoryOptions() {
      if (this.costCategories.length > 0) {
        // Use dynamic categories from API
        return this.costCategories.map((category) => ({
          text: this.formatCostCategoryName(category.category_name || category.name),
          value: category.category_code || category.code,
        }));
      }
      // Fallback to hardcoded categories
      return [
        { text: 'kWh Fixed Charge', value: CostCategory.KWH_FIXED_CHARGE },
        { text: 'On Peak Unit Charge', value: CostCategory.ON_PEAK_UNIT_CHARGE },
        { text: 'Off Peak Unit Charge', value: CostCategory.OFF_PEAK_UNIT_CHARGE },
        { text: 'Sunday Unit Charge', value: CostCategory.SUNDAY_UNIT_CHARGE },
        { text: 'Misc Unit Charge', value: CostCategory.MISC_UNIT_CHARGE },
        { text: 'On Peak Demand Charge', value: CostCategory.ON_PEAK_DEMAND_CHARGE },
        { text: 'Off Peak Demand Charge', value: CostCategory.OFF_PEAK_DEMAND_CHARGE },
        { text: 'Sunday Demand Charge', value: CostCategory.SUNDAY_DEMAND_CHARGE },
        { text: 'Oil Surcharge', value: CostCategory.OIL_SURCHARGE },
        { text: 'kVA Per Unit Charge', value: CostCategory.KVA_PER_UNIT_CHARGE },
        { text: 'Service Charge', value: CostCategory.SERVICE_CHARGE },
        { text: 'VAT', value: CostCategory.VAT },
        { text: 'REA', value: CostCategory.REA },
        { text: 'EWURA', value: CostCategory.EWURA },
      ];
    },
  },

  async created() {
    await this.loadCostCategories();
  },

  methods: {
    /**
     * Loads cost categories from API
     */
    async loadCostCategories(forceRefresh = false) {
      // Skip if CostCategoriesService is not available (mock mode)
      if (!CostCategoriesService) {
        console.log('🔧 CostCategoriesService not available, using hardcoded categories');
        return;
      }

      if (!forceRefresh && Array.isArray(cachedCostCategories)) {
        this.costCategories = cachedCostCategories;
        this.costCategoriesError = cachedCostCategoriesError;
        return;
      }

      if (!forceRefresh && cachedCostCategoriesPromise) {
        this.costCategoriesLoading = true;
        this.costCategoriesError = null;

        try {
          const categories = await cachedCostCategoriesPromise;
          this.costCategories = categories || [];
          this.costCategoriesError = cachedCostCategoriesError;
        } finally {
          this.costCategoriesLoading = false;
        }
        return;
      }

      this.costCategoriesLoading = true;
      this.costCategoriesError = null;

      try {
        console.log('🔧 Loading cost categories from API...');
        cachedCostCategoriesPromise = CostCategoriesService.getActiveCategories();
        const categories = await cachedCostCategoriesPromise;
        this.costCategories = categories || [];
        cachedCostCategories = this.costCategories;
        cachedCostCategoriesError = null;
        console.log('✅ Loaded', this.costCategories.length, 'cost categories from API');
      } catch (error) {
        console.error('❌ Error loading cost categories:', error);
        this.costCategoriesError = error.message;
        cachedCostCategoriesError = error.message;
        // Keep empty array to fall back to hardcoded values
        this.costCategories = [];
        cachedCostCategories = this.costCategories;
        throw error;
      } finally {
        this.costCategoriesLoading = false;
        cachedCostCategoriesPromise = null;
      }
    },

    /**
     * Formats cost category name for display
     * @param {string} name - Category name
     * @returns {string} Formatted name
     */
    formatCostCategoryName(name) {
      if (!name) return 'Unknown Category';

      // Convert snake_case or UPPER_CASE to Title Case
      return name
        .toLowerCase()
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
    },

    /**
     * Formats cost category for display (backward compatibility)
     * @param {string} category - Category code
     * @returns {string} Formatted category name
     */
    formatCostCategory(category) {
      const categoryMap = {
        [CostCategory.KWH_FIXED_CHARGE]: 'kWh Fixed Charge',
        [CostCategory.ON_PEAK_UNIT_CHARGE]: 'On Peak Unit Charge',
        [CostCategory.OFF_PEAK_UNIT_CHARGE]: 'Off Peak Unit Charge',
        [CostCategory.SUNDAY_UNIT_CHARGE]: 'Sunday Unit Charge',
        [CostCategory.MISC_UNIT_CHARGE]: 'Misc Unit Charge',
        [CostCategory.ON_PEAK_DEMAND_CHARGE]: 'On Peak Demand Charge',
        [CostCategory.OFF_PEAK_DEMAND_CHARGE]: 'Off Peak Demand Charge',
        [CostCategory.SUNDAY_DEMAND_CHARGE]: 'Sunday Demand Charge',
        [CostCategory.OIL_SURCHARGE]: 'Oil Surcharge',
        [CostCategory.KVA_PER_UNIT_CHARGE]: 'kVA Per Unit Charge',
        [CostCategory.SERVICE_CHARGE]: 'Service Charge',
        [CostCategory.VAT]: 'VAT',
        [CostCategory.REA]: 'REA',
        [CostCategory.EWURA]: 'EWURA',
      };

      // Try to find in dynamic categories first
      const dynamicCategory = this.costCategories.find(
        (cat) => (cat.category_code || cat.code) === category,
      );
      if (dynamicCategory) {
        return this.formatCostCategoryName(dynamicCategory.category_name || dynamicCategory.name);
      }

      // Fall back to hardcoded mapping
      return categoryMap[category] || category;
    },

    /**
     * Gets category color for display
     * @param {string} category - Category code
     * @returns {string} Color name
     */
    getCategoryColor(category) {
      const colorMap = {
        [CostCategory.KWH_FIXED_CHARGE]: 'blue',
        [CostCategory.ON_PEAK_UNIT_CHARGE]: 'indigo',
        [CostCategory.OFF_PEAK_UNIT_CHARGE]: 'cyan',
        [CostCategory.SUNDAY_UNIT_CHARGE]: 'deep-purple',
        [CostCategory.MISC_UNIT_CHARGE]: 'brown',
        [CostCategory.ON_PEAK_DEMAND_CHARGE]: 'green',
        [CostCategory.OFF_PEAK_DEMAND_CHARGE]: 'teal',
        [CostCategory.SUNDAY_DEMAND_CHARGE]: 'light-green',
        [CostCategory.OIL_SURCHARGE]: 'orange',
        [CostCategory.KVA_PER_UNIT_CHARGE]: 'green',
        [CostCategory.SERVICE_CHARGE]: 'orange',
        [CostCategory.VAT]: 'red',
        [CostCategory.REA]: 'purple',
        [CostCategory.EWURA]: 'teal',
      };
      return colorMap[category] || 'grey';
    },

    /**
     * Gets category icon for display
     * @param {string} category - Category code
     * @returns {string} Icon name
     */
    getCategoryIcon(category) {
      const iconMap = {
        [CostCategory.KWH_FIXED_CHARGE]: 'mdi-flash',
        [CostCategory.ON_PEAK_UNIT_CHARGE]: 'mdi-clock-bolt-outline',
        [CostCategory.OFF_PEAK_UNIT_CHARGE]: 'mdi-weather-night',
        [CostCategory.SUNDAY_UNIT_CHARGE]: 'mdi-calendar-weekend',
        [CostCategory.MISC_UNIT_CHARGE]: 'mdi-counter',
        [CostCategory.ON_PEAK_DEMAND_CHARGE]: 'mdi-gauge-high',
        [CostCategory.OFF_PEAK_DEMAND_CHARGE]: 'mdi-gauge-low',
        [CostCategory.SUNDAY_DEMAND_CHARGE]: 'mdi-calendar-weekend-outline',
        [CostCategory.OIL_SURCHARGE]: 'mdi-oil',
        [CostCategory.KVA_PER_UNIT_CHARGE]: 'mdi-gauge',
        [CostCategory.SERVICE_CHARGE]: 'mdi-wrench',
        [CostCategory.VAT]: 'mdi-percent',
        [CostCategory.REA]: 'mdi-account-group',
        [CostCategory.EWURA]: 'mdi-shield-check',
      };
      return iconMap[category] || 'mdi-currency-usd';
    },
  },
};
