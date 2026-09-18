<template>
  <div class="ytd-energy-sources">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-3">
      <div class="spinner-border spinner-border-sm text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p class="mt-2 text-muted small">Loading YTD energy sources...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="alert alert-warning alert-sm" role="alert">
      <i class="fas fa-exclamation-triangle mr-2"></i>
      <small>{{ errorMessage }}</small>
    </div>

    <!-- Data Display -->
    <div v-else class="ytd-sources-content">
      <!-- YTD Energy Sources Summary -->
      <div class="sources-summary mb-3">
        <div class="row">
          <div class="col-4">
            <div class="source-stat clickable" :class="{ inactive: !visibleSeries.lt}" @click="toggleSeries('lt')">
              <div class="source-value ytd-lt-value">{{ formatNumber(ytdTotals.ltConsumption) }}</div>
              <small class="source-label">LT Total</small>
            </div>
          </div>
          <div class="col-4">
            <div class="source-stat clickable" :class="{ inactive: !visibleSeries.dg}" @click="toggleSeries('dg')">
              <div class="source-value text-warning">{{ formatNumber(ytdTotals.dgGeneration) }}</div>
              <small class="source-label">DG Total</small>
            </div>
          </div>
          <div class="col-4">
            <div class="source-stat clickable" :class="{ inactive: !visibleSeries.solar}" @click="toggleSeries('solar')">
              <div class="source-value text-success">{{ formatNumber(ytdTotals.solarGeneration) }}</div>
              <small class="source-label">Solar Total</small>
            </div>
          </div>
        </div>
      </div>

      <!-- Monthly Energy Sources Chart -->
      <div class="chart-section">
        <div v-if="hasValidSourceData" class="highcharts-container">
          <highcharts :options="chartOptions" class="chart-wrapper"></highcharts>
        </div>
        <div v-else class="no-data-message">
          <small class="text-muted">No energy source data available</small>
        </div>
      </div>

      <!-- Key Metrics -->
      <div class="key-metrics mt-3">
        <div class="row">
          <div class="col-6">
            <div class="metric-small">
              <span class="metric-label">Renewable %:</span>
              <span class="metric-value">{{ totalRenewablePercentage }}</span>
            </div>
          </div>
          <div class="col-6">
            <div class="metric-small">
              <span class="metric-label">Backup %:</span>
              <span class="metric-value">{{ totalBackupPercentage }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import chartTheme from '../mixins/chartTheme';

export default {
  name: 'YTDEnergySources',
  mixins: [chartTheme],
  data() {
    return {
      visibleSeries: {
        lt: true,
        dg: true,
        solar: true,
      },
    };
  },
  computed: {
    ...mapGetters('energyTrendDashboard', [
      'ytdData',
      'ytdMonthlyData',
      'currentYear',
    ]),

    /**
     * Check if YTD data is loading
     */
    isLoading() {
      return this.$store.getters['energyTrendDashboard/isLoading']('ytd');
    },

    /**
     * Check if there's a YTD data error
     */
    hasError() {
      return this.$store.getters['energyTrendDashboard/hasError']('ytd');
    },

    /**
     * Get error message for display
     */
    errorMessage() {
      const error = this.$store.getters['energyTrendDashboard/getError']('ytd');
      return error ? error.message : 'Unable to load YTD energy sources data';
    },

    /**
     * Check if we have valid data to display
     */
    hasValidData() {
      return this.ytdMonthlyData && this.ytdMonthlyData.length > 0;
    },

    /**
     * Check if we have valid source data for charts
     */
    hasValidSourceData() {
      return this.hasValidData
             && this.ytdMonthlyData.some((month) => month.sources
               && (month.sources.lt > 0 || month.sources.dg > 0 || month.sources.solar > 0));
    },

    /**
     * Sort monthly data chronologically
     * Sorts by actual date (Feb 2025 → Jan 2026) not by month number
     */
    sortedMonthlyData() {
      if (!this.hasValidData) return [];

      return [...this.ytdMonthlyData].sort((a, b) => {
        // Create date objects for proper chronological sorting
        const dateA = new Date(a.year, a.month - 1); // month - 1 because Date uses 0-based months
        const dateB = new Date(b.year, b.month - 1);
        return dateB - dateA;
      })
        .slice(0, 13); // Current month + last 12 months
    },

    /**
     * Get month categories for chart x-axis
     */
    monthCategories() {
      if (!this.hasValidData) return [];
      return this.sortedMonthlyData.map((m) => {
        const shortMonth = m.monthName.substring(0, 3);
        const shortYear = String(m.year).slice(-2);
        return `${shortMonth}'${shortYear}`;
      });
    },

    /**
     * Prepare chart data for Highcharts stacked column
     */
    chartData() {
      if (!this.hasValidSourceData) return [];

      const series = [
        {
          name: 'LT Consumption',
          visible: this.visibleSeries.lt,
          data: this.sortedMonthlyData.map((month) => month.sources?.lt || 0),
          color: '#354493',
        },
        {
          name: 'DG Generation',
          visible: this.visibleSeries.dg,
          data: this.sortedMonthlyData.map((month) => month.sources?.dg || 0),
          color: '#FFC107',
        },
        {
          name: 'Solar Generation',
          visible: this.visibleSeries.solar,
          data: this.sortedMonthlyData.map((month) => month.sources?.solar || 0),
          color: '#21C77C',
        },
      ];

      const energyTotalLabels = this.sortedMonthlyData.map((month) => {
        const total = (this.visibleSeries.lt ? month.sources?.lt || 0 : 0)
          + (this.visibleSeries.dg ? month.sources?.dg || 0 : 0)
          + (this.visibleSeries.solar ? month.sources?.solar || 0 : 0);
        return total > 0 ? total : null;
      });
      if (energyTotalLabels.some((total) => total > 0)) {
        series.push({
          name: 'Energy Total',
          data: energyTotalLabels,
          color: 'transparent',
          type: 'scatter',
          showInLegend: false,
          enableMouseTracking: false,
          marker: {
            enabled: false,
          },
          dataLabels: {
            enabled: true,
            allowOverlap: true,
            crop: false,
            overflow: 'allow',
            y: -6,
            style: {
              fontWeight: 'bold',
              fontSize: '9px',
            },
            formatter() {
              return this.y >= 1000 ? `${(this.y / 1000).toFixed(0)}K` : this.y;
            },
          },
        });
      }

      return series;
    },

    chartOptions() {
      const energyAxisMax = this.sortedMonthlyData.reduce((max, month) => {
        const total = (month.sources?.lt || 0)
          + (month.sources?.dg || 0)
          + (month.sources?.solar || 0);
        return Math.max(max, total);
      }, 0);
      const baseOptions = {
        chart: {
          type: 'column',
          height: null,
          margin: [30, 10, 30, 55],
        },
        title: {
          text: null,
        },
        xAxis: {
          categories: this.monthCategories,
          gridLineWidth: 0,
          minorGridLineWidth: 0,
        },
        yAxis: {
          gridLineWidth: 0,
          minorGridLineWidth: 0,
          min: 0,
          max: energyAxisMax > 0 ? energyAxisMax * 1.15 : undefined,
          title: {
            text: null,
          },
          labels: {
            formatter() {
              return this.value >= 1000 ? `${(this.value / 1000).toFixed(0)}K` : this.value;
            },
          },
          stackLabels: {
            enabled: false,
          },
        },
        legend: {
          enabled: false,
        },
        tooltip: {
          shared: true,
          formatter() {
            let tooltip = `<b>${this.x}</b><br/>`;
            let total = 0;
            this.points.forEach((point) => {
              const value = point.y >= 1000 ? `${(point.y / 1000).toFixed(1)}K` : point.y.toFixed(0);
              tooltip += `<span style="color:${point.color}">●</span> ${point.series.name}: <b>${value} kWh</b><br/>`;
              total += point.y;
            });
            const totalFormatted = total >= 1000 ? `${(total / 1000).toFixed(1)}K` : total.toFixed(0);
            tooltip += `<b>Total: ${totalFormatted} kWh</b>`;
            return tooltip;
          },
        },
        plotOptions: {
          column: {
            stacking: 'normal',
            minPointLength: 3,
            dataLabels: {
              enabled: false,
            },
            borderWidth: 0,
          },
        },
        series: this.chartData,
      };

      return this.mergeWithTheme(baseOptions);
    },

    /**
     * Calculate YTD totals for energy sources
     */
    ytdTotals() {
      if (!this.hasValidData) {
        return {
          ltConsumption: 0,
          dgGeneration: 0,
          solarGeneration: 0,
          totalEnergy: 0,
        };
      }

      return this.sortedMonthlyData.reduce((totals, month) => {
        const monthlyTotal = (month.sources?.lt || 0) + (month.sources?.dg || 0) + (month.sources?.solar || 0);

        return {
          ltConsumption: totals.ltConsumption + (month.sources?.lt || 0),
          dgGeneration: totals.dgGeneration + (month.sources?.dg || 0),
          solarGeneration: totals.solarGeneration + (month.sources?.solar || 0),
          totalEnergy: totals.totalEnergy + monthlyTotal,
        };
      }, {
        ltConsumption: 0,
        dgGeneration: 0,
        solarGeneration: 0,
        totalEnergy: 0,
      });
    },

    /**
     * Calculate total renewable percentage
     */
    totalRenewablePercentage() {
      if (this.ytdTotals.totalEnergy === 0) return 'N/A';

      const percentage = (this.ytdTotals.solarGeneration / this.ytdTotals.totalEnergy) * 100;
      return `${percentage.toFixed(1)}%`;
    },

    /**
     * Calculate total backup percentage
     */
    totalBackupPercentage() {
      if (this.ytdTotals.totalEnergy === 0) return 'N/A';

      const percentage = (this.ytdTotals.dgGeneration / this.ytdTotals.totalEnergy) * 100;
      return `${percentage.toFixed(1)}%`;
    },
  },

  mounted() {
    this._resizeObserver = new ResizeObserver(() => {
      this.$nextTick(() => {
        const hcComponents = this.$children.filter((c) => c.chart);
        hcComponents.forEach((c) => c.chart && c.chart.reflow());
      });
    });
    this._resizeObserver.observe(this.$el);
  },

  beforeDestroy() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
  },

  methods: {
    /**
     * Calculate total energy for a month
     */
    getMonthTotal(month) {
      if (!month.sources) return 0;

      const lt = month.sources.lt || 0;
      const dg = month.sources.dg || 0;
      const solar = month.sources.solar || 0;

      return lt + dg + solar;
    },

    /**
     * Get abbreviated month label
     */
    getMonthLabel(monthName) {
      if (!monthName) return '';
      return monthName.substring(0, 3);
    },

    formatNumber(value) {
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(0);
    },

    /**
     * Toggle visibility of chart series
     */
    toggleSeries(seriesName) {
      this.visibleSeries[seriesName] = !this.visibleSeries[seriesName];
    },
  },
};
</script>

<style scoped>
.ytd-energy-sources {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.ytd-sources-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.sources-summary {
  flex-shrink: 0;
  margin-bottom: 8px;
}

.source-stat {
  text-align: center;
  padding: 6px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  margin-bottom: 6px;
}

.source-value {
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1;
}

.source-label {
  color: var(--text-muted);
  font-size: 0.7rem;
  font-weight: 500;
}

.source-stat.clickable {
  cursor: pointer;
}

.source-stat.inactive {
  opacity: 0.4;
}

.chart-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* Highcharts Container */
.highcharts-container {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.chart-wrapper {
  flex: 1;
  width: 100%;
  min-height: 100px;
}

.no-data-message {
  text-align: center;
  padding: 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.key-metrics {
  flex-shrink: 0;
  margin-top: 4px; /* Reduced margin */
}

.metric-small {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 6px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  margin-bottom: 3px;
}

.metric-label {
  font-size: 0.7rem;
  color: var(--text-muted);
  font-weight: 500;
}

.metric-value {
  font-size: 0.75rem;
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

.ytd-lt-value {
  color: var(--color-primary);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .source-stat {
    padding: 6px;
    margin-bottom: 6px;
  }

  .source-value {
    font-size: 0.9rem;
  }

  .source-label {
    font-size: 0.7rem;
  }

  .metric-small {
    padding: 4px 6px;
    margin-bottom: 3px;
  }

  .metric-label,
  .metric-value {
    font-size: 0.7rem;
  }

  .chart-section {
    min-height: 120px;
  }

  .chart-wrapper {
    min-height: 100px;
  }
}
</style>
