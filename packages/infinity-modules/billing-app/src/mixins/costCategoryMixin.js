/**
 * Cost Category Mixin
 * Provides dynamic cost category management for components
 */

import { CostCategoriesService } from '../services';
import { CostCategory } from '../types';
import { getChargeLabel } from '../utils/chargeMaster';

const CATEGORY_ORDER_COLORS = [
  'blue',
  'orange',
  'green',
  'purple',
  'red',
  'teal',
  'indigo',
  'cyan',
  'deep-purple',
  'brown',
];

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
     * Uses Master Data labels first and falls back to legacy charge codes.
     */
    costCategoryOptions() {
      if (this.costCategories.length > 0) {
        return this.costCategories.map((category) => ({
          text: this.getMasterCategoryLabel(category),
          value: category.category_code || category.code,
        }));
      }

      return Object.values(CostCategory).map((category) => ({
        text: this.formatCostCategory(category),
        value: category,
      }));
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
        cachedCostCategoriesPromise = CostCategoriesService.getActiveCategories();
        const categories = await cachedCostCategoriesPromise;
        this.costCategories = categories || [];
        cachedCostCategories = this.costCategories;
        cachedCostCategoriesError = null;
      } catch (error) {
        console.error('❌ Error loading cost categories:', error);
        this.costCategoriesError = error.message;
        cachedCostCategoriesError = error.message;
        // Keep empty array to fall back to legacy charge labels.
        this.costCategories = [];
        cachedCostCategories = this.costCategories;
        throw error;
      } finally {
        this.costCategoriesLoading = false;
        cachedCostCategoriesPromise = null;
      }
    },

    getMasterCategoryLabel(category = {}) {
      const categoryCode = category.category_code || category.code;
      const genericLabel = getChargeLabel(categoryCode);
      if (genericLabel && genericLabel !== categoryCode) {
        return genericLabel;
      }

      const masterLabel = category.category_name || category.name;
      if (masterLabel) {
        return masterLabel;
      }

      return this.formatChargeCodeLabel(categoryCode);
    },

    /**
     * Formats a legacy/internal charge code for display
     * @param {string} code - Category code
     * @returns {string} Formatted label
     */
    formatChargeCodeLabel(code) {
      if (!code) return 'Unknown Category';

      const localeKey = `billing.charges.${code}`;
      if (this.$te && this.$te(localeKey)) {
        return this.$t(localeKey);
      }

      const fallbackLabel = getChargeLabel(code);
      if (fallbackLabel && fallbackLabel !== code) return fallbackLabel;

      // Convert snake_case or UPPER_CASE to Title Case
      return code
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
      const dynamicCategory = this.costCategories.find(
        (cat) => (cat.category_code || cat.code) === category,
      );
      if (dynamicCategory) {
        return this.getMasterCategoryLabel(dynamicCategory);
      }

      return this.formatChargeCodeLabel(category);
    },

    /**
     * Gets category color for display
     * @param {string} category - Category code
     * @returns {string} Color name
     */
    getCategoryColor(category) {
      const orderedCategories = [...this.costCategories].sort((a, b) => {
        const aOrder = Number(a.calculation_order ?? a.order ?? Number.MAX_SAFE_INTEGER);
        const bOrder = Number(b.calculation_order ?? b.order ?? Number.MAX_SAFE_INTEGER);
        return aOrder - bOrder;
      });
      const categoryIndex = orderedCategories.findIndex(
        (cat) => (cat.category_code || cat.code) === category,
      );

      if (categoryIndex < 0) {
        return 'grey';
      }

      return CATEGORY_ORDER_COLORS[categoryIndex % CATEGORY_ORDER_COLORS.length];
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
