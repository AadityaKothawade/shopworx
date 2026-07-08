<template>
  <div class="mtd-analysis-compact">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-3">
      <div class="spinner-border spinner-border-sm text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p class="mt-2 text-muted small">Loading analysis...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="alert alert-warning alert-sm" role="alert">
      <i class="fas fa-exclamation-triangle mr-2"></i>
      <small>{{ errorMessage }}</small>
    </div>

    <!-- Data Display -->
    <div v-else class="mtd-data-display">
      <!-- Key Metrics Grid - Optimized Layout -->
      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-icon bg-danger">
            <i class="fas fa-bolt"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formattedHtTotal }}</div>
            <div class="metric-label">HT Reading</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon bg-primary">
            <i class="fas fa-plug"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formattedLtTotal }}</div>
            <div class="metric-label">LT Reading</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon bg-warning">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ formattedTransformerLoss }}</div>
            <div class="metric-label">Loss</div>
          </div>
        </div>

        <div class="metric-card">
          <div class="metric-icon bg-info">
            <i class="fas fa-percentage"></i>
          </div>
          <div class="metric-content">
            <div class="metric-value">{{ efficiencyRatio }}</div>
            <div class="metric-label">Efficiency</div>
          </div>
        </div>
      </div>

      <!-- Additional Insights -->
      <div class="insights-section">
        <div class="insight-row">
          <span class="insight-label">Loss Percentage:</span>
          <span class="insight-value">{{ lossPercentage }}</span>
        </div>
        <div class="insight-row">
          <span class="insight-label">Total MTD Energy:</span>
          <span class="insight-value">{{ formattedTotalMtdEnergy }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
// import BarChart from './BarChart.vue'

export default {
  name: 'MTDAnalysis',
  components: {
  },
  computed: {
    ...mapGetters('energyTrendDashboard/energy', [
      'mtdAnalysis',
    ]),

    /**
     * Check if MTD data is loading
     */
    isLoading() {
      return this.$store.getters['energyTrendDashboard/energy/isLoading']('mtd');
    },

    /**
     * Check if there's an MTD data error
     */
    hasError() {
      return this.$store.getters['energyTrendDashboard/energy/hasError']('mtd');
    },

    /**
     * Get error message for display
     */
    errorMessage() {
      const error = this.$store.getters['energyTrendDashboard/energy/getError']('mtd');
      return error ? error.message : 'Unable to load MTD analysis data';
    },

    /**
     * Check if we have valid meter data
     */
    hasValidMeterData() {
      return this.mtdAnalysis?.meterReadings
             && (this.mtdAnalysis.meterReadings.ht > 0 || this.mtdAnalysis.meterReadings.lt > 0);
    },

    /**
     * Check if we have valid source data
     */
    hasValidSourceData() {
      return this.mtdAnalysis?.sourceBreakdown
             && (this.mtdAnalysis.sourceBreakdown.lt > 0
              || this.mtdAnalysis.sourceBreakdown.dg > 0
              || this.mtdAnalysis.sourceBreakdown.solar > 0);
    },

    /**
     * Format HT meter total
     */
    formattedHtTotal() {
      const value = this.mtdAnalysis?.meterReadings?.ht;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format LT meter total
     */
    formattedLtTotal() {
      const value = this.mtdAnalysis?.meterReadings?.lt;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Calculate and format transformer loss
     * Implements Requirements 3.3: transformer loss calculation
     */
    formattedTransformerLoss() {
      const loss = this.calculateTransformerLoss();
      return loss != null ? `${this.formatNumber(loss, 2)} kWh` : 'N/A';
    },

    /**
     * Calculate transformer loss percentage
     */
    transformerLossPercentage() {
      const loss = this.calculateTransformerLoss();
      const ht = this.mtdAnalysis?.meterReadings?.ht;

      if (loss != null && ht != null && ht > 0) {
        const percentage = (loss / ht) * 100;
        return `${percentage.toFixed(1)}% of HT reading`;
      }
      return 'Percentage not available';
    },

    /**
     * Format LT consumption
     */
    formattedLtConsumption() {
      const value = this.mtdAnalysis?.sourceBreakdown?.lt;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format DG generation
     */
    formattedDgGeneration() {
      const value = this.mtdAnalysis?.sourceBreakdown?.dg;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format Solar generation
     */
    formattedSolarGeneration() {
      const value = this.mtdAnalysis?.sourceBreakdown?.solar;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Calculate and format total MTD energy
     */
    formattedTotalMtdEnergy() {
      const total = this.calculateTotalMtdEnergy();
      return total != null ? `${this.formatNumber(total, 2)} kWh` : 'N/A';
    },

    /**
     * Calculate LT consumption percentage
     */
    ltConsumptionPercentage() {
      const lt = this.mtdAnalysis?.sourceBreakdown?.lt;
      const total = this.calculateTotalMtdEnergy();

      if (lt != null && total != null && total > 0) {
        const percentage = (lt / total) * 100;
        return `${percentage.toFixed(1)}% of total`;
      }
      return 'N/A';
    },

    /**
     * Calculate DG generation percentage
     */
    dgGenerationPercentage() {
      const dg = this.mtdAnalysis?.sourceBreakdown?.dg;
      const total = this.calculateTotalMtdEnergy();

      if (dg != null && total != null && total > 0) {
        const percentage = (dg / total) * 100;
        return `${percentage.toFixed(1)}% of total`;
      }
      return 'N/A';
    },

    /**
     * Calculate Solar generation percentage
     */
    solarGenerationPercentage() {
      const solar = this.mtdAnalysis?.sourceBreakdown?.solar;
      const total = this.calculateTotalMtdEnergy();

      if (solar != null && total != null && total > 0) {
        const percentage = (solar / total) * 100;
        return `${percentage.toFixed(1)}% of total`;
      }
      return 'N/A';
    },

    /**
     * Prepare data for meter comparison chart
     */
    meterComparisonData() {
      if (!this.hasValidMeterData) return [];

      const readings = this.mtdAnalysis.meterReadings;
      const loss = this.calculateTransformerLoss();

      return [
        {
          name: 'HT Meter',
          value: readings.ht || 0,
          color: '#dc3545',
        },
        {
          name: 'LT Meter',
          value: readings.lt || 0,
          color: '#00508f',
        },
        {
          name: 'Transformer Loss',
          value: loss || 0,
          color: '#f7b731',
        },
      ];
    },

    /**
     * Chart options for meter comparison
     */
    meterChartOptions() {
      return {
        title: '',
        showLegend: true,
        showValues: true,
        unit: 'kWh',
      };
    },

    /**
     * Prepare data for source distribution chart
     */
    sourceDistributionData() {
      if (!this.hasValidSourceData) return [];

      const sources = this.mtdAnalysis.sourceBreakdown;

      return [
        {
          name: 'LT Consumption',
          value: sources.lt || 0,
          color: '#00508f',
        },
        {
          name: 'DG Generation',
          value: sources.dg || 0,
          color: '#f7b731',
        },
        {
          name: 'Solar Generation',
          value: sources.solar || 0,
          color: '#55bd3a',
        },
      ];
    },

    /**
     * Chart options for source distribution
     */
    sourceChartOptions() {
      return {
        title: '',
        showLegend: true,
        showValues: true,
        unit: 'kWh',
      };
    },

    /**
     * Calculate efficiency ratio (LT/HT)
     */
    efficiencyRatio() {
      const ht = this.mtdAnalysis?.meterReadings?.ht;
      const lt = this.mtdAnalysis?.meterReadings?.lt;

      if (ht != null && lt != null && ht > 0) {
        const ratio = (lt / ht) * 100;
        return `${ratio.toFixed(1)}%`;
      }
      return 'N/A';
    },

    /**
     * Calculate renewable energy percentage
     */
    renewablePercentage() {
      const solar = this.mtdAnalysis?.sourceBreakdown?.solar;
      const total = this.calculateTotalMtdEnergy();

      if (solar != null && total != null && total > 0) {
        const percentage = (solar / total) * 100;
        return `${percentage.toFixed(1)}%`;
      }
      return 'N/A';
    },

    /**
     * Calculate backup energy percentage
     */
    backupPercentage() {
      const dg = this.mtdAnalysis?.sourceBreakdown?.dg;
      const total = this.calculateTotalMtdEnergy();

      if (dg != null && total != null && total > 0) {
        const percentage = (dg / total) * 100;
        return `${percentage.toFixed(1)}%`;
      }
      return 'N/A';
    },

    /**
     * Calculate loss percentage
     */
    lossPercentage() {
      const loss = this.calculateTransformerLoss();
      const ht = this.mtdAnalysis?.meterReadings?.ht;

      if (loss != null && ht != null && ht > 0) {
        const percentage = (loss / ht) * 100;
        return `${percentage.toFixed(1)}%`;
      }
      return 'N/A';
    },
  },

  methods: {
    /**
     * Calculate transformer loss (HT - LT)
     * Implements Requirements 3.3: transformer loss calculation
     */
    calculateTransformerLoss() {
      const readings = this.mtdAnalysis?.meterReadings;
      if (!readings || readings.ht == null || readings.lt == null) {
        return null;
      }

      return readings.ht - readings.lt < 0 ? 0 : readings.ht - readings.lt;
    },

    /**
     * Calculate total MTD energy from all sources
     */
    calculateTotalMtdEnergy() {
      const sources = this.mtdAnalysis?.sourceBreakdown;
      if (!sources) return null;

      const lt = sources.lt || 0;
      const dg = sources.dg || 0;
      const solar = sources.solar || 0;

      return lt + dg + solar;
    },

    /**
     * Format numbers with appropriate decimal places and units
     * Implements Requirements 3.4: consistent data formatting
     */
    formatNumber(value, decimals = 2) {
      if (value == null || isNaN(value)) return 'N/A';

      // Use different formatting based on value size
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      } if (value < 1 && value > 0) {
        return value.toFixed(3);
      }
      return value.toFixed(decimals);
    },
  },
};
</script>

<style scoped>
.mtd-analysis-compact {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.mtd-data-display {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px; /* Increased gap for better spacing */
}

/* Optimized Metrics Grid Layout */
.metrics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px; /* Increased gap */
  flex: 1;
  min-height: 0; /* Allow shrinking */
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background-color: var(--bg-secondary);
  border-radius: 6px;
  border: 1px solid var(--border-light);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.metric-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.metric-icon {
  width: 30px; /* Slightly increased size */
  height: 30px; /* Slightly increased size */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 13px; /* Slightly increased font size */
  flex-shrink: 0;
}

.metric-icon.bg-danger {
  background-color: #dc3545;
}

.metric-icon.bg-primary {
  background-color: var(--color-primary);
}

.metric-icon.bg-warning {
  background-color: var(--color-warning);
}

.metric-icon.bg-info {
  background-color: #17a2b8;
}

.metric-content {
  flex: 1;
  min-width: 0;
}

.metric-value {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
  word-break: break-word;
}

.metric-label {
  font-size: 0.72rem;
  color: var(--text-secondary);
  font-weight: 500;
  line-height: 1.1;
}

/* Insights Section */
.insights-section {
  flex-shrink: 0;
  background-color: var(--bg-secondary);
  border-radius: 6px;
  padding: 8px;
  border: 1px solid var(--border-light);
}

.insight-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
}

.insight-row:not(:last-child) {
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 4px;
  padding-bottom: 4px;
}

.insight-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.insight-value {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-primary);
}

/* Loading and Error States */
.alert-sm {
  padding: 8px 12px;
  font-size: 0.875rem;
}

.spinner-border-sm {
  width: 1.5rem;
  height: 1.5rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .metric-card {
    padding: 6px;
  }

  .metric-icon {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }

  .metric-value {
    font-size: 0.8rem;
  }

  .metric-label {
    font-size: 0.7rem;
  }

  .insights-section {
    padding: 6px;
  }

  .insight-label,
  .insight-value {
    font-size: 0.7rem;
  }
}

@media (max-width: 576px) {
  .mtd-data-display {
    gap: 8px;
  }

  .metrics-grid {
    gap: 4px;
  }

  .metric-card {
    padding: 4px;
    gap: 6px;
  }

  .metric-icon {
    width: 24px;
    height: 24px;
    font-size: 10px;
  }

  .metric-value {
    font-size: 0.75rem;
  }

  .metric-label {
    font-size: 0.65rem;
  }
}
</style>
