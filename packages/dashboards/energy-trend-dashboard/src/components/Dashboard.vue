<template>
  <div class="dashboard">
    <!-- Dashboard Content - Single Page Layout -->
    <div class="dashboard-content">
      <div class="container-fluid">
        <!-- Global Loading State -->
        <div v-if="isInitialLoading" class="loading-overlay">
          <div class="loading-content">
            <div class="spinner-border text-primary mb-3" role="status">
              <span class="sr-only">Loading...</span>
            </div>
            <h5>Loading Dashboard Data...</h5>
            <p class="text-muted">Please wait while we fetch the latest energy data</p>
          </div>
        </div>

        <!-- Global Error State -->
        <div v-else-if="hasGlobalError" class="alert alert-danger" role="alert">
          <div class="d-flex align-items-center">
            <i class="fas fa-exclamation-triangle fa-2x mr-3"></i>
            <div>
              <h5 class="alert-heading mb-1">Dashboard Error</h5>
              <p class="mb-2">{{ globalErrorMessage }}</p>
              <button class="btn btn-outline-danger btn-sm" @click="handleRefresh">
                <i class="fas fa-redo mr-1"></i>
                Retry
              </button>
            </div>
          </div>
        </div>

        <!-- Single Page TV Dashboard Layout -->
        <div v-else class="tv-dashboard-grid">
          <!-- Top Row: Quick Stats with Month-over-Month Comparisons -->
          <div class="stats-row">
            <div class="stat-card">
              <div class="stat-icon bg-danger">
                <i class="fas fa-file-invoice-dollar"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ quickStats.billAmount }}</div>
                <div class="stat-label">
                  MTD Bill
                  <div v-if="quickStats.billComparison" class="stat-comparison">
                    <i :class="comparisonIconClass(quickStats.billComparison)"></i>
                    <span :class="comparisonTextClass(quickStats.billComparison)">
                      {{ quickStats.billComparison.percentage }}% vs last month
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-primary">
                <i class="fas fa-bolt"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ quickStats.totalEnergy }}</div>
                <div class="stat-label">
                  Live Energy
                  <div class="stat-comparison">
                    <i class="fas fa-clock"></i>
                    <span class="text-muted">Real-time</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-warning">
                <i class="fas fa-tachometer-alt"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ quickStats.dieselEfficiency }}</div>
                <div class="stat-label">
                  DG Efficiency
                  <div v-if="quickStats.efficiencyComparison" class="stat-comparison">
                    <i :class="comparisonIconClass(quickStats.efficiencyComparison)"></i>
                    <span :class="comparisonTextClass(quickStats.efficiencyComparison)">
                      {{ quickStats.efficiencyComparison.percentage }}% vs last month
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon bg-success">
                <i class="fas fa-sun"></i>
              </div>
              <div class="stat-content">
                <div class="stat-value">{{ quickStats.solarPercentage }}</div>
                <div class="stat-label">
                  Solar % (MTD)
                  <div v-if="quickStats.solarComparison" class="stat-comparison">
                    <i :class="comparisonIconClass(quickStats.solarComparison)"></i>
                    <span :class="comparisonTextClass(quickStats.solarComparison)">
                      {{ quickStats.solarComparison.percentage }}pp vs last month
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Content Grid: 2 Column Layout -->
          <div class="main-grid">
            <!-- Left Column: Live Energy & MTD Analysis -->
            <div class="left-column">
              <!-- Live Energy -->
              <div class="grid-card">
                <div class="card-header">
                  <h6 class="card-title">
                    <i class="fas fa-bolt mr-2"></i>
                    Live Energy Sources
                  </h6>
                </div>
                <div class="card-body">
                  <LiveEnergy />
                </div>
              </div>

              <!-- MTD Analysis (Expanded) -->
              <div class="grid-card">
                <div class="card-header">
                  <h6 class="card-title">
                    <i class="fas fa-chart-bar mr-2"></i>
                    MTD Analysis
                  </h6>
                </div>
                <div class="card-body">
                  <MTDAnalysis />
                </div>
              </div>
            </div>

            <!-- Right Column: LTM Widgets Stacked -->
            <div class="ytd-column">
              <!-- YTD Meter Trends -->
              <div class="grid-card">
                <div class="card-header">
                  <h6 class="card-title">
                    <i class="fas fa-chart-line mr-2"></i>
                    LTM Trends (Energy & Billing)
                  </h6>
                </div>
                <div class="card-body">
                  <YTDTrends />
                </div>
              </div>

              <!-- YTD Energy Sources -->
              <div class="grid-card">
                <div class="card-header">
                  <h6 class="card-title">
                    <i class="fas fa-chart-area mr-2"></i>
                    LTM Energy Sources (LT, DG, Solar)
                  </h6>
                </div>
                <div class="card-body">
                  <YTDEnergySources />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import LiveEnergy from './LiveEnergy.vue';
import MTDAnalysis from './MTDAnalysis.vue';
import YTDTrends from './YTDTrends.vue';
import YTDEnergySources from './YTDEnergySources.vue';

export default {
  name: 'Dashboard',
  components: {
    LiveEnergy,
    MTDAnalysis,
    YTDTrends,
    YTDEnergySources,
  },
  data() {
    return {
      // Auto-refresh configuration
      autoRefreshEnabled: true,
      refreshInterval: 30000, // 30 seconds
      refreshTimer: null,

      // Loading states
      isInitialLoading: true,
      isRefreshing: false,

      // Error handling
      initializationError: null,

      // Dashboard state
      lastManualRefresh: null,
    };
  },
  computed: {
    ...mapGetters('energyTrendDashboard/energy', [
      'isAnyLoading',
      'hasAnyError',
      'lastDataFetch',
      'isPolling',
      'mtdBilling',
      'mtdDiesel',
      'liveData',
      'ytdMonthlyData',
    ]),

    /**
     * Check if there's a global dashboard error
     */
    hasGlobalError() {
      return !!this.initializationError || this.hasAnyError;
    },

    /**
     * Get global error message
     */
    globalErrorMessage() {
      if (this.initializationError) {
        return this.initializationError.message || 'Failed to initialize dashboard';
      }
      return 'Unable to load dashboard data. Please check your connection and try again.';
    },

    /**
     * Get API connection status class
     */
    apiStatusClass() {
      if (this.hasGlobalError) return 'status-error';
      if (this.isPolling) return 'status-connected';
      return 'status-disconnected';
    },

    /**
     * Calculate quick stats for the stats bar with month-over-month comparisons
     */
    quickStats() {
      const { mtdBilling } = this;
      const { mtdDiesel } = this;
      const { liveData } = this;
      const ytdData = this.ytdMonthlyData;

      // Debug: Log the data we're working with
      console.log('QuickStats Debug:', {
        mtdBilling,
        mtdDiesel,
        liveData,
        ytdData: ytdData?.slice(0, 3), // Just first 3 months for brevity
      });

      // Get current and last month data for comparisons
      const currentMonth = new Date().getMonth() + 1; // 1-12
      const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
      const currentYear = new Date().getFullYear();
      const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;

      console.log('Date calculation:', {
        currentMonth, lastMonth, currentYear, lastMonthYear,
      });

      // Find last month data from YTD
      const lastMonthData = ytdData?.find((item) => item.month === lastMonth && item.year === lastMonthYear);

      console.log('Last month data found:', lastMonthData);

      // Calculate MTD Bill with comparison to last month
      let billAmount = 'N/A';
      let billComparison = null;
      if (mtdBilling?.billAmount) {
        const amount = mtdBilling.billAmount;
        const { currency } = mtdBilling;
        const currencyPrefix = currency ? `${currency} ` : '';

        // Format current bill amount
        if (amount >= 1000000) {
          billAmount = `${currencyPrefix}${(amount / 1000000).toFixed(1)}M`;
        } else if (amount >= 1000) {
          billAmount = `${currencyPrefix}${(amount / 1000).toFixed(0)}K`;
        } else {
          billAmount = `${currencyPrefix}${amount.toFixed(0)}`;
        }

        // Calculate comparison with last month (daily average basis)
        if (lastMonthData?.billAmount) {
          const currentDayOfMonth = new Date().getDate();
          const daysInLastMonth = new Date(lastMonthYear, lastMonth, 0).getDate();

          const currentDailyAvg = amount / currentDayOfMonth;
          const lastMonthDailyAvg = lastMonthData.billAmount / daysInLastMonth;

          const percentChange = ((currentDailyAvg - lastMonthDailyAvg) / lastMonthDailyAvg) * 100;
          billComparison = {
            percentage: Math.abs(percentChange).toFixed(1),
            trend: percentChange >= 0 ? 'up' : 'down',
            isGood: percentChange < 0, // Lower bill is good
          };

          console.log('Bill comparison calculated:', billComparison);
        } else {
          console.log('No last month bill data for comparison');
        }
      } else {
        console.log('No current MTD billing data');
      }

      // Calculate Live Energy (keep as current implementation)
      let totalEnergy = 'N/A';
      if (liveData?.totalEnergy) {
        totalEnergy = `${this.formatQuickStatNumber(liveData.totalEnergy)} kWh`;
      }

      // Calculate DG Efficiency with comparison to last month
      let dieselEfficiency = 'N/A';
      let efficiencyComparison = null;
      if (mtdDiesel?.totalKwh && mtdDiesel?.totalLitres && mtdDiesel.totalLitres > 0) {
        const currentEfficiency = mtdDiesel.totalKwh / mtdDiesel.totalLitres;
        dieselEfficiency = `${currentEfficiency.toFixed(1)} kWh/L`;

        // Compare with last month efficiency
        if (lastMonthData?.dieselLitres && lastMonthData?.sources?.dg && lastMonthData.dieselLitres > 0) {
          console.log('Calculating efficiency comparison with last month data:', {
            lastMonthDieselLitres: lastMonthData.dieselLitres,
            lastMonthDgKwh: lastMonthData.sources.dg,
          });
          const lastMonthEfficiency = lastMonthData.sources.dg / lastMonthData.dieselLitres;
          const percentChange = ((currentEfficiency - lastMonthEfficiency) / lastMonthEfficiency) * 100;

          efficiencyComparison = {
            percentage: Math.abs(percentChange).toFixed(1),
            trend: percentChange >= 0 ? 'up' : 'down',
            isGood: percentChange >= 0, // Higher efficiency is good
          };

          console.log('Efficiency comparison calculated:', efficiencyComparison);
        } else {
          console.log('No last month diesel data for efficiency comparison');
        }
      } else {
        console.log('No current MTD diesel data');
      }

      // Calculate Solar Percentage with comparison to last month
      let solarPercentage = 'N/A';
      let solarComparison = null;

      // Current month solar percentage (MTD) - use mtdAnalysis data
      const mtdAnalysis = this.$store.getters['energyTrendDashboard/energy/mtdAnalysis'];
      if (mtdAnalysis?.sourceBreakdown) {
        const { lt, dg, solar } = mtdAnalysis.sourceBreakdown;
        const totalMTDEnergy = (lt || 0) + (dg || 0) + (solar || 0);
        if (totalMTDEnergy > 0) {
          const currentSolarPercent = (solar / totalMTDEnergy) * 100;
          solarPercentage = `${currentSolarPercent.toFixed(1)}%`;

          // Compare with last month
          if (lastMonthData?.sources) {
            const { lt: lastLt, dg: lastDg, solar: lastSolar } = lastMonthData.sources;
            const lastMonthTotalEnergy = (lastLt || 0) + (lastDg || 0) + (lastSolar || 0);
            if (lastMonthTotalEnergy > 0) {
              const lastMonthSolarPercent = (lastSolar / lastMonthTotalEnergy) * 100;
              const percentChange = currentSolarPercent - lastMonthSolarPercent;

              solarComparison = {
                percentage: Math.abs(percentChange).toFixed(1),
                trend: percentChange >= 0 ? 'up' : 'down',
                isGood: percentChange >= 0, // Higher solar percentage is good
              };

              console.log('Solar comparison calculated:', solarComparison);
            }
          } else {
            console.log('No last month sources data for solar comparison');
          }
        }
      } else {
        console.log('No current MTD analysis data');
      }

      const result = {
        billAmount,
        billComparison,
        totalEnergy,
        dieselEfficiency,
        efficiencyComparison,
        solarPercentage,
        solarComparison,
      };

      console.log('Final quickStats result:', result);

      return result;
    },
  },

  async mounted() {
    // Initialize dashboard when component mounts
    await this.initializeDashboard();
  },

  beforeDestroy() {
    // Cleanup when component is destroyed
    this.cleanupDashboard();
  },

  methods: {
    /**
     * Initialize dashboard - fetch data and start polling
     */
    async initializeDashboard() {
      try {
        this.isInitialLoading = true;
        this.initializationError = null;

        console.log('Initializing dashboard...');

        // Initialize dashboard through Vuex store
        const result = await this.$store.dispatch('energyTrendDashboard/energy/initializeDashboard', {
          enablePolling: this.autoRefreshEnabled,
          pollingInterval: this.refreshInterval,
        });

        if (!result.success) {
          throw result.error || new Error('Dashboard initialization failed');
        }

        console.log('Dashboard initialized successfully');
      } catch (error) {
        console.error('Dashboard initialization error:', error);
        this.initializationError = error;

        // Try to show cached data if available
        this.handleInitializationError(error);
      } finally {
        this.isInitialLoading = false;
      }
    },

    /**
     * Handle manual refresh
     */
    async handleRefresh() {
      if (this.isRefreshing) return;

      try {
        this.isRefreshing = true;
        this.initializationError = null;

        console.log('Manual refresh triggered');

        // Refresh data through Vuex store
        await this.$store.dispatch('energyTrendDashboard/energy/refreshData');

        // Update last manual refresh timestamp
        this.lastManualRefresh = new Date();

        console.log('Manual refresh completed');
      } catch (error) {
        console.error('Manual refresh error:', error);

        // Show error notification but don't break the UI
        this.$store.dispatch('energyTrendDashboard/energy/handleApiError', {
          type: 'dashboard',
          error,
        });
      } finally {
        this.isRefreshing = false;
      }
    },

    /**
     * Handle initialization errors gracefully
     */
    handleInitializationError(error) {
      // Log error for debugging
      console.error('Dashboard initialization failed:', error);

      // Try to continue with cached data if available
      const hasAnyData = this.$store.getters['energyTrendDashboard/energy/mtdBilling']
                        || this.$store.getters['energyTrendDashboard/energy/liveData']
                        || this.$store.getters['energyTrendDashboard/energy/ytdData'];

      if (hasAnyData) {
        console.log('Continuing with cached data');
        // Clear the error after a delay to show cached data
        setTimeout(() => {
          this.initializationError = null;
        }, 3000);
      }
    },

    /**
     * Cleanup dashboard resources
     */
    cleanupDashboard() {
      console.log('Cleaning up dashboard...');

      // Stop polling and clear resources
      this.$store.dispatch('energyTrendDashboard/energy/cleanupDashboard');

      // Clear local timers
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = null;
      }
    },

    /**
     * Format numbers for quick stats
     */
    formatQuickStatNumber(value) {
      if (value == null || isNaN(value)) return 'N/A';

      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(0);
    },

    /**
     * Get comparison icon class based on trend and whether it's good or bad
     */
    comparisonIconClass(comparison) {
      if (!comparison) return '';

      const baseClass = comparison.trend === 'up' ? 'fas fa-arrow-up' : 'fas fa-arrow-down';
      const colorClass = comparison.isGood ? 'text-success' : 'text-danger';

      return `${baseClass} ${colorClass}`;
    },

    /**
     * Get comparison text class based on whether the trend is good or bad
     */
    comparisonTextClass(comparison) {
      if (!comparison) return 'text-muted';

      return comparison.isGood ? 'text-success' : 'text-danger';
    },
  },
};
</script>

<style scoped>
/* Dashboard Layout */
.dashboard {
  min-height: 100vh;
  background-color: var(--bg-primary);
  display: flex;
  flex-direction: column;
}

/* Dashboard Content */
.dashboard-content {
  flex: 1;
  padding: 10px 0;
  overflow: hidden;
}

/* TV Dashboard Layout */
.tv-dashboard-grid {
  height: calc(100vh - 60px); /* Account for smaller header */
  max-height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
  gap: 8px; /* Reduced gap to give more space to main content */
  padding: 0 15px 15px 15px; /* Maintain padding for better spacing */
  overflow: hidden;
}

/* Stats Row */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px; /* Increased gap */
  height: 75px; /* Increased height further */
  flex-shrink: 0;
  overflow: hidden; /* Prevent content overflow */
}

.stat-card {
  background: linear-gradient(180deg, var(--bg-card), var(--bg-secondary));
  border: 1px solid var(--border-light);
  border-radius: 8px;
  box-shadow: 0 2px 10px var(--shadow-color);
  display: flex;
  align-items: center;
  padding: 8px; /* Reduced padding to fit in 75px container */
  transition: box-shadow 0.2s ease;
  height: 100%; /* Ensure it fills the container */
  max-height: 75px; /* Match the stats-row height */
}

.stat-card:hover {
  border-color: var(--brand-green);
  box-shadow: 0 4px 14px var(--shadow-color);
}

.stat-icon {
  width: 40px; /* Reduced to fit in 70px container */
  height: 40px; /* Reduced to fit in 70px container */
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px; /* Reduced margin */
  color: white;
  font-size: 16px; /* Reduced font size */
  flex-shrink: 0;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.2rem; /* Reduced to fit in 70px container */
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1; /* Tighter line height */
}

.stat-label {
  color: var(--text-muted);
  font-size: 0.8rem; /* Reduced font size */
  font-weight: 500;
  line-height: 1.1; /* Tighter line height */
}

/* Main Grid - 2 Column Layout with YTD stacked */
.main-grid {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 12px; /* Increased gap to prevent overlapping */
  flex: 1;
  min-height: 0; /* Important for grid items to shrink */
  overflow: hidden; /* Prevent overflow */
  position: relative; /* Ensure proper positioning */
  z-index: 0; /* Lower z-index than stats */
}

.left-column {
  display: flex;
  flex-direction: column;
  gap: 10px; /* Increased gap to prevent overlapping */
  min-height: 0;
}

.left-column .grid-card:first-child {
  flex: 1.3; /* Balanced space for Live Energy */
}

.left-column .grid-card:last-child {
  flex: 0.7; /* Adequate space for MTD Analysis */
}

.ytd-column {
  display: flex;
  flex-direction: column;
  gap: 10px; /* Increased gap to prevent overlapping */
  min-height: 0;
}

.ytd-column .grid-card {
  flex: 1; /* Equal space for both YTD widgets */
}

.grid-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  box-shadow: 0 2px 10px var(--shadow-color);
  display: flex;
  flex-direction: column;
  min-height: 0; /* Important for content to fit */
}

.grid-card .card-header {
  background-color: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
  border-radius: 8px 8px 0 0;
  padding: 6px 12px; /* Balanced padding */
  flex-shrink: 0;
}

.grid-card .card-title {
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.82rem; /* Slightly larger for readability */
  margin: 0;
  line-height: 1.2;
}

.grid-card .card-body {
  flex: 1;
  padding: 10px; /* Balanced padding */
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* Dashboard Header */
.dashboard-header {
  background: var(--bg-header);
  color: white;
  padding: 10px 0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  flex-shrink: 0;
}

.dashboard-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
}

.dashboard-subtitle {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  margin-top: 2px;
}

.dashboard-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 15px;
}

.btn-outline-primary {
  border-color: rgba(255, 255, 255, 0.5);
  color: white;
  background-color: transparent;
}

.btn-outline-primary:hover {
  background-color: rgba(255, 255, 255, 0.1);
  border-color: white;
  color: white;
}

.btn-outline-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.custom-control-label {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.9rem;
}

.custom-control-input:checked ~ .custom-control-label::before {
  background-color: var(--color-success);
  border-color: var(--color-success);
}

.last-updated-info {
  color: rgba(255, 255, 255, 0.7);
}

/* Dashboard Content */
.dashboard-content {
  flex: 1;
  padding: 20px 0;
  overflow: hidden;
}

.dashboard-grid {
  height: 100%;
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(6, 19, 31, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}

.loading-content {
  text-align: center;
  padding: 40px;
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.loading-content .spinner-border {
  width: 3rem;
  height: 3rem;
}

/* Quick Stats */
.quick-stats-card {
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: var(--bg-secondary);
  border-radius: 6px;
  margin-bottom: 10px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
  font-size: 18px;
}

.stat-icon.bg-primary {
  background-color: var(--color-primary);
}

.stat-icon.bg-warning {
  background-color: var(--color-warning);
}

.stat-icon.bg-success {
  background-color: var(--color-success);
}

.stat-icon.bg-info {
  background-color: #17a2b8;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.2;
}

.stat-label {
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
}

/* Dashboard Cards */
.dashboard-card {
  background: var(--bg-card);
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  height: calc(42vh - 40px); /* Reduced height to fit without scrolling */
  display: flex;
  flex-direction: column;
}

.dashboard-card .card-header {
  background-color: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
  border-radius: 8px 8px 0 0 !important;
  padding: 12px 20px;
  flex-shrink: 0;
}

.dashboard-card .card-title {
  color: var(--text-primary);
  font-weight: 600;
  font-size: 1rem;
}

.dashboard-card .card-body {
  flex: 1;
  overflow: hidden;
}

/* Global Error State */
.alert-danger {
  border-radius: 8px;
  border: none;
  box-shadow: 0 2px 4px rgba(220, 53, 69, 0.2);
}

.alert-heading {
  color: #721c24;
}

/* Status Indicators */
.status-indicator {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-left: 5px;
}

.status-connected {
  background-color: var(--color-success);
  animation: pulse 2s infinite;
}

.status-disconnected {
  background-color: var(--color-warning);
}

.status-error {
  background-color: #dc3545;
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

/* Responsive Design */
/* Smaller Desktop Screens (1400px - 1600px) */
@media (max-width: 1600px) and (min-width: 1400px) {
  .tv-dashboard-grid {
    height: calc(100vh - 60px); /* Keep same height */
    gap: 6px; /* Reduced gap for more content space */
    padding: 0 12px 12px 12px; /* Moderate padding */
  }

  .stats-row {
    height: 70px; /* Adequate stats row height */
    gap: 8px;
  }

  .main-grid {
    gap: 10px; /* Adequate gap between columns */
  }

  .left-column {
    gap: 8px; /* Adequate gap between widgets */
  }

  .ytd-column {
    gap: 8px; /* Adequate gap for YTD widgets */
  }

  .grid-card .card-header {
    padding: 6px 10px; /* Moderate header padding */
  }

  .grid-card .card-body {
    padding: 8px; /* Moderate body padding */
  }

  .stat-card {
    padding: 6px; /* Further reduced for smaller screens */
    max-height: 65px; /* Ensure it fits in reduced stats row */
  }

  .stat-value {
    font-size: 1.1rem; /* Further reduced for smaller screens */
  }

  .stat-icon {
    width: 36px;
    height: 36px;
    font-size: 14px;
    margin-right: 8px;
  }
}

@media (max-width: 1200px) {
  .main-grid {
    grid-template-columns: 280px 1fr;
  }

  .stats-row {
    gap: 10px;
  }

  .stat-card {
    padding: 12px;
  }

  .stat-value {
    font-size: 1.2rem;
  }

  .tv-dashboard-grid {
    height: calc(100vh - 85px); /* Slightly more buffer for smaller screens */
    padding: 0 15px 15px 15px;
  }
}

@media (max-width: 992px) {
  .tv-dashboard-grid {
    height: auto; /* Remove fixed height on tablets */
    min-height: calc(100vh - 90px);
    padding: 0 15px 20px 15px;
  }

  .main-grid {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto;
    gap: 20px;
  }

  .left-column {
    grid-row: 1;
  }

  .ytd-column {
    grid-row: 2;
  }

  .stats-row {
    grid-template-columns: repeat(2, 1fr);
    height: auto;
  }

  .grid-card {
    height: auto;
    min-height: 400px;
    margin-bottom: 20px;
  }
}

@media (max-width: 768px) {
  .dashboard-header {
    padding: 10px 0;
  }

  .dashboard-title {
    font-size: 1.5rem;
    margin-bottom: 5px;
  }

  .dashboard-subtitle {
    font-size: 0.8rem;
  }

  .dashboard-controls {
    justify-content: flex-start;
    margin-top: 10px;
    flex-wrap: wrap;
  }

  .dashboard-content {
    padding: 10px 0;
  }

  .tv-dashboard-grid {
    height: auto;
    min-height: calc(100vh - 100px); /* More buffer for mobile */
    padding: 0 10px 15px 10px;
  }

  .stats-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .stat-card {
    padding: 15px;
  }

  .stat-icon {
    width: 40px;
    height: 40px;
    font-size: 16px;
    margin-right: 12px;
  }

  .stat-value {
    font-size: 1.2rem;
  }

  .stat-label {
    font-size: 0.8rem;
  }

  .grid-card {
    height: auto;
    min-height: 350px;
  }
}

@media (max-width: 576px) {
  .dashboard-title {
    font-size: 1.25rem;
  }

  .dashboard-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .btn-outline-primary {
    font-size: 0.9rem;
    padding: 0.375rem 0.75rem;
  }

  .quick-stats-card {
    padding: 15px;
  }

  .stat-item {
    padding: 10px;
  }

  .stat-value {
    font-size: 1.1rem;
  }

  .dashboard-card {
    min-height: 300px;
  }
}

/* Print Styles */
@media print {
  .dashboard-header,
  .loading-overlay {
    display: none !important;
  }

  .dashboard {
    background-color: white !important;
  }

  .dashboard-content {
    padding: 0 !important;
  }
}

/* Stat Comparison Styles */
.stat-comparison {
  margin-top: 4px;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-comparison i {
  font-size: 0.7rem;
}

.stat-comparison .text-success {
  color: var(--color-success) !important;
}

.stat-comparison .text-danger {
  color: #dc3545 !important;
}

.stat-comparison .text-muted {
  color: var(--text-muted) !important;
}
</style>
