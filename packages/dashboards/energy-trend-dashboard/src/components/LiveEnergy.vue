<template>
  <div class="live-energy-compact">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-3">
      <div class="spinner-border spinner-border-sm text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p class="mt-2 text-muted small">Loading live data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="alert alert-warning alert-sm" role="alert">
      <i class="fas fa-exclamation-triangle mr-2"></i>
      <small>{{ errorMessage }}</small>
    </div>

    <!-- Data Display -->
    <div v-else class="live-energy-content">
      <!-- Live Indicator -->
      <div class="live-indicator mb-2">
        <span class="live-dot"></span>
        <small class="text-muted ml-2">Live Data</small>
        <small class="text-muted ml-auto">{{ formattedLastUpdated }}</small>
      </div>

      <!-- Energy Values in Cards - Optimized Layout -->
      <div class="energy-cards">
        <div class="energy-card">
          <div class="energy-icon bg-primary">
            <i class="fas fa-plug"></i>
          </div>
          <div class="energy-info">
            <div class="energy-value">{{ formattedLtValue }}</div>
            <div class="energy-label">LT</div>
            <div class="energy-percentage">{{ formattedLtPercentage }}</div>
          </div>
        </div>

        <div class="energy-card">
          <div class="energy-icon bg-warning">
            <i class="fas fa-cog"></i>
          </div>
          <div class="energy-info">
            <div class="energy-value">{{ formattedDgValue }}</div>
            <div class="energy-label">DG</div>
            <div class="energy-percentage">{{ formattedDgPercentage }}</div>
          </div>
        </div>

        <div class="energy-card">
          <div class="energy-icon bg-success">
            <i class="fas fa-sun"></i>
          </div>
          <div class="energy-info">
            <div class="energy-value">{{ formattedSolarValue }}</div>
            <div class="energy-label">Solar</div>
            <div class="energy-percentage">{{ formattedSolarPercentage }}</div>
          </div>
        </div>
      </div>

      <!-- Additional Energy Insights -->
      <div class="energy-insights">
        <div class="insight-row">
          <span class="insight-label">Peak Source:</span>
          <span class="insight-value">{{ peakEnergySource }}</span>
        </div>
        <div class="insight-row">
          <span class="insight-label">Renewable %:</span>
          <span class="insight-value">{{ renewablePercentage }}</span>
        </div>
        <div class="insight-row">
          <span class="insight-label">Last Updated:</span>
          <span class="insight-value">{{ formattedLastUpdated }}</span>
        </div>
      </div>

      <!-- Total Energy -->
      <div class="total-energy mt-2 pt-2 border-top">
        <div class="d-flex justify-content-between align-items-center">
          <span class="font-weight-bold small">Total:</span>
          <span class="total-value">{{ formattedTotalEnergy }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
// import PieChart from './PieChart.vue'

export default {
  name: 'LiveEnergy',
  computed: {
    ...mapGetters('energyTrendDashboard/energy', [
      'liveData',
      'liveEnergySources',
      'liveTotalEnergy',
    ]),

    /**
     * Check if live data is loading
     */
    isLoading() {
      return this.$store.getters['energyTrendDashboard/energy/isLoading']('live');
    },

    /**
     * Check if there's a live data error
     */
    hasError() {
      return this.$store.getters['energyTrendDashboard/energy/hasError']('live');
    },

    /**
     * Get error message for display
     */
    errorMessage() {
      const error = this.$store.getters['energyTrendDashboard/energy/getError']('live');
      return error ? error.message : 'Unable to load live energy data';
    },

    /**
     * Get last updated timestamp
     */
    lastUpdated() {
      return this.liveData?.timestamp;
    },

    /**
     * Check if we have valid energy data to display
     */
    hasValidData() {
      return this.liveEnergySources
             && (this.liveEnergySources.lt?.value > 0
              || this.liveEnergySources.dg?.value > 0
              || this.liveEnergySources.solar?.value > 0);
    },

    /**
     * Format LT energy value
     */
    formattedLtValue() {
      const value = this.liveEnergySources?.lt?.value;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format LT percentage
     */
    formattedLtPercentage() {
      const percentage = this.calculateSourcePercentage('lt');
      return percentage != null ? `${percentage.toFixed(1)}%` : 'N/A';
    },

    /**
     * Format DG energy value
     */
    formattedDgValue() {
      const value = this.liveEnergySources?.dg?.value;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format DG percentage
     */
    formattedDgPercentage() {
      const percentage = this.calculateSourcePercentage('dg');
      return percentage != null ? `${percentage.toFixed(1)}%` : 'N/A';
    },

    /**
     * Format Solar energy value
     */
    formattedSolarValue() {
      const value = this.liveEnergySources?.solar?.value;
      return value != null ? `${this.formatNumber(value, 2)} kWh` : 'N/A';
    },

    /**
     * Format Solar percentage
     */
    formattedSolarPercentage() {
      const percentage = this.calculateSourcePercentage('solar');
      return percentage != null ? `${percentage.toFixed(1)}%` : 'N/A';
    },

    /**
     * Format total energy value
     */
    formattedTotalEnergy() {
      const total = this.liveTotalEnergy || this.calculateTotalEnergy();
      return total != null ? `${this.formatNumber(total, 2)} kWh` : 'N/A';
    },

    /**
     * Format last updated timestamp
     */
    formattedLastUpdated() {
      if (!this.lastUpdated) return 'Unknown';

      const date = new Date(this.lastUpdated);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;

      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    },

    /**
     * Get the peak energy source
     */
    peakEnergySource() {
      if (!this.hasValidData) return 'N/A';

      const sources = this.liveEnergySources;
      let maxSource = 'N/A';
      let maxValue = 0;

      if (sources.lt?.value > maxValue) {
        maxValue = sources.lt.value;
        maxSource = 'LT';
      }

      if (sources.dg?.value > maxValue) {
        maxValue = sources.dg.value;
        maxSource = 'DG';
      }

      if (sources.solar?.value > maxValue) {
        maxValue = sources.solar.value;
        maxSource = 'Solar';
      }

      return maxSource;
    },

    /**
     * Calculate renewable energy percentage
     */
    renewablePercentage() {
      if (!this.hasValidData) return 'N/A';

      const sources = this.liveEnergySources;
      const solarValue = sources.solar?.value || 0;
      const total = this.calculateTotalEnergy();

      if (total > 0) {
        const percentage = (solarValue / total) * 100;
        return `${percentage.toFixed(1)}%`;
      }

      return 'N/A';
    },
  },

  methods: {
    /**
     * Calculate percentage contribution for a specific source
     * This implements the business logic for energy source percentage calculation
     * as specified in Requirements 2.3
     */
    calculateSourcePercentage(sourceType) {
      const sources = this.liveEnergySources;
      if (!sources || !sources[sourceType]) return null;

      const sourceValue = sources[sourceType].value;
      const total = this.calculateTotalEnergy();

      if (sourceValue == null || total == null || total === 0) {
        return 0;
      }

      return (sourceValue / total) * 100;
    },

    /**
     * Calculate total energy from all sources
     */
    calculateTotalEnergy() {
      const sources = this.liveEnergySources;
      if (!sources) return null;

      const ltValue = sources.lt?.value || 0;
      const dgValue = sources.dg?.value || 0;
      const solarValue = sources.solar?.value || 0;

      return ltValue + dgValue + solarValue;
    },

    /**
     * Format numbers with appropriate decimal places and units
     * @param {number} value - Number to format
     * @param {number} decimals - Number of decimal places
     * @returns {string} - Formatted number string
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
.live-energy-compact {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.live-energy-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.live-indicator {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.live-dot {
  width: 8px;
  height: 8px;
  background-color: var(--color-success);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(40, 167, 69, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(40, 167, 69, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(40, 167, 69, 0);
  }
}

.energy-cards {
  display: flex;
  flex-direction: column;
  gap: 6px; /* Reduced gap */
  flex-shrink: 0;
}

.energy-card {
  display: flex;
  align-items: center;
  gap: 8px; /* Reduced gap */
  padding: 6px; /* Reduced padding */
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
}

.energy-icon {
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

.energy-icon.bg-primary {
  background-color: var(--color-primary);
}

.energy-icon.bg-warning {
  background-color: var(--color-warning);
}

.energy-icon.bg-success {
  background-color: var(--color-success);
}

.energy-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.energy-value {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary);
}

.energy-label {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 500;
}

.energy-percentage {
  font-size: 0.75rem;
  color: var(--text-secondary);
  font-weight: 600;
}

.energy-insights {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  padding: 8px;
  margin-top: 8px;
  flex-shrink: 0;
}

.insight-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 0;
  font-size: 0.75rem;
}

.insight-row:not(:last-child) {
  border-bottom: 1px solid var(--border-light);
  margin-bottom: 4px;
  padding-bottom: 4px;
}

.insight-label {
  color: var(--text-muted);
  font-weight: 500;
}

.insight-value {
  color: var(--text-primary);
  font-weight: 600;
}

.total-energy {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  padding: 6px 10px; /* Reduced padding */
  border-radius: 4px;
  flex-shrink: 0;
}

.total-value {
  font-size: 1rem;
  font-weight: 700;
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
  .energy-card {
    padding: 6px;
    gap: 6px;
  }

  .energy-icon {
    width: 25px;
    height: 25px;
    font-size: 10px;
  }

  .energy-value {
    font-size: 0.8rem;
  }

  .energy-label {
    font-size: 0.7rem;
  }

  .energy-insights {
    padding: 6px;
  }

  .insight-row {
    font-size: 0.7rem;
  }
}
</style>
