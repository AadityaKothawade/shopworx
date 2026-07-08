<template>
  <div class="mtd-summary-compact">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-3">
      <div class="spinner-border spinner-border-sm text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p class="mt-2 text-muted small">Loading MTD data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="alert alert-warning alert-sm" role="alert">
      <i class="fas fa-exclamation-triangle mr-2"></i>
      <small>{{ errorMessage }}</small>
    </div>

    <!-- Data Display -->
    <div v-else>
      <!-- Billing Information -->
      <div class="billing-section mb-3">
        <div class="billing-card">
          <div class="billing-header">
            <i class="fas fa-file-invoice-dollar text-primary mr-2"></i>
            <span class="billing-title">MTD Bill</span>
          </div>
          <div class="billing-amount">{{ formattedBillAmount }}</div>
          <small class="billing-period text-muted">{{ formattedBillingPeriod }}</small>
        </div>
      </div>

      <!-- Diesel Information -->
      <div class="diesel-section mb-3">
        <div class="row">
          <div class="col-6">
            <div class="metric-card">
              <div class="metric-icon bg-warning">
                <i class="fas fa-gas-pump"></i>
              </div>
              <div class="metric-details">
                <div class="metric-value">{{ formattedDieselConsumption }}</div>
                <small class="metric-label">Diesel (L)</small>
              </div>
            </div>
          </div>
          <div class="col-6">
            <div class="metric-card">
              <div class="metric-icon bg-info">
                <i class="fas fa-tachometer-alt"></i>
              </div>
              <div class="metric-details">
                <div class="metric-value">{{ formattedDieselEfficiency }}</div>
                <small class="metric-label">Efficiency</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Additional Metrics -->
      <div class="additional-metrics">
        <div class="row">
          <div class="col-6">
            <div class="small-metric">
              <span class="small-metric-label">HT Reading:</span>
              <span class="small-metric-value">{{ formattedHtReading }}</span>
            </div>
          </div>
          <div class="col-6">
            <div class="small-metric">
              <span class="small-metric-label">Generated:</span>
              <span class="small-metric-value">{{ formattedDieselKwh }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'MTDSummary',
  computed: {
    ...mapGetters('energyTrendDashboard/energy', [
      'mtdBilling',
      'mtdDiesel',
      'dieselEfficiency',
    ]),

    /**
     * Check if MTD data is loading
     */
    isLoading() {
      return this.$store.getters['energyTrendDashboard/energy/isLoading']('mtd');
    },

    /**
     * Check if there's an MTD error
     */
    hasError() {
      return this.$store.getters['energyTrendDashboard/energy/hasError']('mtd');
    },

    /**
     * Get error message for display
     */
    errorMessage() {
      const error = this.$store.getters['energyTrendDashboard/energy/getError']('mtd');
      return error ? error.message : 'Unable to load MTD data';
    },

    /**
     * Format bill amount with currency
     */
    formattedBillAmount() {
      const amount = this.mtdBilling?.billAmount;
      const currency = this.mtdBilling?.currency;

      if (amount == null) return 'N/A';

      return currency ? `${currency} ${this.formatNumber(amount, 0)}` : this.formatNumber(amount, 0);
    },

    /**
     * Format HT meter reading
     */
    formattedHtReading() {
      const reading = this.mtdBilling?.htMeterReading;
      return reading != null ? `${this.formatNumber(reading, 0)} kWh` : 'N/A';
    },

    /**
     * Format diesel consumption in litres
     */
    formattedDieselConsumption() {
      const litres = this.mtdDiesel?.totalLitres;
      return litres != null ? `${this.formatNumber(litres, 0)}` : 'N/A';
    },

    /**
     * Format diesel kWh generation
     */
    formattedDieselKwh() {
      const kwh = this.mtdDiesel?.totalKwh;
      return kwh != null ? `${this.formatNumber(kwh, 0)} kWh` : 'N/A';
    },

    /**
     * Format diesel efficiency (kWh per litre)
     */
    formattedDieselEfficiency() {
      const efficiency = this.calculateDieselEfficiency();
      return efficiency != null ? `${this.formatNumber(efficiency, 1)} kWh/L` : 'N/A';
    },

    /**
     * Format billing period
     */
    formattedBillingPeriod() {
      return this.mtdBilling?.billingPeriod || 'Current Month';
    },
  },

  methods: {
    /**
     * Calculate diesel efficiency (kWh per litre)
     */
    calculateDieselEfficiency() {
      const totalKwh = this.mtdDiesel?.totalKwh;
      const totalLitres = this.mtdDiesel?.totalLitres;

      if (totalKwh == null || totalLitres == null || totalLitres === 0) {
        return null;
      }

      return totalKwh / totalLitres;
    },

    /**
     * Format numbers with appropriate decimal places
     */
    formatNumber(value, decimals = 2) {
      if (value == null || isNaN(value)) return 'N/A';

      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(decimals);
    },
  },
};
</script>

<style scoped>
.mtd-summary-compact {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.billing-section {
  flex-shrink: 0;
}

.billing-card {
  background: var(--bg-header);
  color: white;
  padding: 15px;
  border-radius: 8px;
  text-align: center;
}

.billing-header {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
}

.billing-title {
  font-weight: 600;
  font-size: 0.9rem;
}

.billing-amount {
  font-size: 1.4rem;
  font-weight: 700;
  margin-bottom: 5px;
}

.billing-period {
  opacity: 0.9;
  font-size: 0.8rem;
}

.diesel-section {
  flex-shrink: 0;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 6px;
  margin-bottom: 8px;
}

.metric-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  flex-shrink: 0;
}

.metric-icon.bg-warning {
  background-color: var(--color-warning);
}

.metric-icon.bg-info {
  background-color: #17a2b8;
}

.metric-details {
  flex: 1;
  text-align: center;
}

.metric-value {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
}

.metric-label {
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 500;
}

.additional-metrics {
  flex-shrink: 0;
}

.small-metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  margin-bottom: 6px;
}

.small-metric-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 500;
}

.small-metric-value {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
}

.alert-sm {
  padding: 8px 12px;
  font-size: 0.875rem;
}

.spinner-border-sm {
  width: 1.5rem;
  height: 1.5rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .billing-card {
    padding: 12px;
  }

  .billing-amount {
    font-size: 1.2rem;
  }

  .metric-card {
    padding: 10px;
    margin-bottom: 6px;
  }

  .metric-icon {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }

  .metric-value {
    font-size: 0.9rem;
  }

  .small-metric {
    padding: 6px 10px;
    margin-bottom: 4px;
  }
}
</style>
