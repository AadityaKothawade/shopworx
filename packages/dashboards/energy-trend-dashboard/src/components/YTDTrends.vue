<template>
  <div class="ytd-trends-compact">
    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-3">
      <div class="spinner-border spinner-border-sm text-primary" role="status">
        <span class="sr-only">Loading...</span>
      </div>
      <p class="mt-2 text-muted small">Loading YTD data...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="hasError" class="alert alert-warning alert-sm" role="alert">
      <i class="fas fa-exclamation-triangle mr-2"></i>
      <small>{{ errorMessage }}</small>
    </div>

    <!-- Data Display -->
    <div v-else class="ytd-data-display">
      <!-- YTD Summary Stats -->
      <div class="ytd-summary mb-3">
        <div class="row">
          <div class="col-4">
            <div class="ytd-stat">
              <div class="ytd-value ytd-ht-value">{{ formatNumber(ytdTotals.ht) }}</div>
              <small class="ytd-label">HT Total</small>
            </div>
          </div>
          <div class="col-4">
            <div class="ytd-stat clickable" :class="{ inactive: !visibleSeries.lt}" @click="toggleSeries('lt')">
              <div class="ytd-value ytd-lt-value">{{ formatNumber(ytdTotals.lt) }}</div>
              <small class="ytd-label">LT Total</small>
            </div>
          </div>
          <div class="col-4">
            <div class="ytd-stat clickable" :class="{ inactive: !visibleSeries.loss}" @click="toggleSeries('loss')">
              <div class="ytd-value ytd-loss-value">{{ formatNumber(ytdTotals.transformerLoss) }}</div>
              <small class="ytd-label">Loss Total</small>
            </div>
          </div>
        </div>
      </div>

      <!-- YTD Meter Data Chart -->
      <div class="chart-section">
        <div v-if="hasValidMeterData" class="highcharts-container">
          <highcharts :options="chartOptions" class="chart-wrapper"></highcharts>
        </div>
        <div v-else class="no-data-message">
          <small class="text-muted">No meter data available</small>
        </div>
      </div>

      <!-- Key Metrics -->
      <div class="key-metrics">
        <div class="row">
          <div class="col-6">
            <div class="metric-small">
              <span class="metric-label">Avg Monthly:</span>
              <span class="metric-value">{{ averageMonthlyConsumption }}</span>
            </div>
          </div>
          <div class="col-6">
            <div class="metric-small">
              <span class="metric-label">Avg Loss %:</span>
              <span class="metric-value">{{ averageLossPercentage }}</span>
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
  name: 'YTDTrends',
  mixins: [chartTheme],
  data() {
    return {
      visibleSeries: {
        loss: true,
        lt: true,
        bill: true,
      },
    };
  },
  computed: {
    ...mapGetters('energyTrendDashboard', [
      'ytdData',
      'ytdMonthlyData',
      'currentYear',
      'mtdCurrency',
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
      return error ? error.message : 'Unable to load YTD trends data';
    },

    /**
     * Check if we have valid data to display
     */
    hasValidData() {
      return this.ytdMonthlyData && this.ytdMonthlyData.length > 0;
    },

    /**
     * Check if we have valid meter data for charts
     */
    hasValidMeterData() {
      return this.hasValidData
             && this.ytdMonthlyData.some((month) => month.meterReadings
               && (month.meterReadings.ht > 0 || month.meterReadings.lt > 0));
    },

    /**
     * Sort monthly data chronologically
     * Implements Requirements 4.3: chronological data ordering
     * Sorts by actual date (Feb 2025 → Jan 2026) not by month number
     */
    sortedMonthlyData() {
      if (!this.hasValidData) return [];

      return [...this.ytdMonthlyData]
        .sort((a, b) => {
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

    billingCurrency() {
      return this.mtdCurrency || this.sortedMonthlyData.find((month) => month.currency)?.currency || '';
    },

    /**
     * Prepare chart data for Highcharts with Loss on top, LT below in stack, billing as line
     */
    chartData() {
      if (!this.hasValidMeterData) return [];

      const series = [
        // Transformer Loss as stacked column (on top for better visibility)
        {
          name: 'Transformer Loss',
          visible: this.visibleSeries.loss,
          data: this.sortedMonthlyData.map((month) => {
            const ht = month.meterReadings?.ht || 0;
            const lt = month.meterReadings?.lt || 0;
            return Math.max(0, ht - lt); // Ensure non-negative loss
          }),
          color: '#FFC107',
          type: 'column',
          yAxis: 0,
          stack: 'energy',
        },
        // LT Reading as stacked column (base)
        {
          name: 'LT Reading',
          visible: this.visibleSeries.lt,
          data: this.sortedMonthlyData.map((month) => month.meterReadings?.lt || 0),
          color: '#354493',
          type: 'column',
          yAxis: 0,
          stack: 'energy',
        },
      ];

      const energyTotalLabels = this.sortedMonthlyData.map((month) => {
        const ht = month.meterReadings?.ht || 0;
        const lt = month.meterReadings?.lt || 0;
        const loss = Math.max(0, ht - lt);
        const total = (this.visibleSeries.lt ? lt : 0)
          + (this.visibleSeries.loss ? loss : 0);
        return total > 0 ? total : null;
      });
      if (energyTotalLabels.some((total) => total > 0)) {
        series.push({
          name: 'Energy Total',
          data: energyTotalLabels,
          color: 'transparent',
          type: 'scatter',
          yAxis: 0,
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

      // Add billing data as line chart if available
      const billingData = this.sortedMonthlyData.map((month) => month.billAmount || 0);
      const billSourceMeta = {
        manual: {
          label: 'Manual',
          icon: '',
        },
        calculated: {
          label: 'Calculated',
          icon: 'fas fa-calculator',
        },
        none: {
          label: '',
          icon: '',
        },
      };

      if (billingData.some((amount) => amount > 0)) {
        series.push({
          name: this.billingCurrency ? `Monthly Bill (${this.billingCurrency})` : 'Monthly Bill',
          visible: this.visibleSeries.bill,
          data: this.sortedMonthlyData.map((month, index) => ({
            y: billingData[index],
            billSource: month.billSource,
            billSourceLabel: billSourceMeta[month.billSource].label,
            billSourceIcon: billSourceMeta[month.billSource].icon,
          })),
          color: '#FF5252',
          type: 'line',
          yAxis: 1,
          lineWidth: 3,
          marker: {
            radius: 4,
            symbol: 'circle',
          },
        });
      }

      return series;
    },

    chartOptions() {
      const { billingCurrency } = this;
      const energyAxisMax = this.sortedMonthlyData.reduce((max, month) => {
        const ht = month.meterReadings?.ht || 0;
        const lt = month.meterReadings?.lt || 0;
        return Math.max(max, lt + Math.max(0, ht - lt));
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
        yAxis: [{
          // Primary Y-axis for energy readings (stacked columns)
          gridLineWidth: 0,
          minorGridLineWidth: 0,
          title: {
            text: null,
          },
          visible: true,
          showEmpty: true,
          max: energyAxisMax > 0 ? energyAxisMax * 1.15 : undefined,
          labels: {
            formatter() {
              return this.value >= 1000 ? `${(this.value / 1000).toFixed(0)}K` : this.value;
            },
          },
          stackLabels: {
            enabled: false,
          },
        }, {
          // Secondary Y-axis for billing (line chart)
          gridLineWidth: 0,
          minorGridLineWidth: 0,
          title: {
            text: null,
          },
          labels: {
            formatter() {
              if (this.value >= 1000000) {
                return `${(this.value / 1000000).toFixed(1)}M`;
              } if (this.value >= 1000) {
                return `${(this.value / 1000).toFixed(0)}K`;
              }
              return this.value;
            },
          },
          opposite: true,
          visible: true,
          showEmpty: true,
        }],
        legend: {
          enabled: false,
        },
        tooltip: {
          shared: true,
          formatter() {
            let tooltip = `<b>${this.x}</b><br/>`;
            let stackTotal = 0;

            // Show stacked columns first (Loss and LT)
            const stackedPoints = this.points.filter((p) => p.series.type === 'column');
            stackedPoints.forEach((point) => {
              const value = point.y >= 1000 ? `${(point.y / 1000).toFixed(1)}K` : point.y.toFixed(0);
              tooltip += `<span style="color:${point.color}">●</span> ${point.series.name}: <b>${value} kWh</b><br/>`;
              stackTotal += point.y;
            });

            // Show HT Total (sum of stacked columns)
            if (stackedPoints.length > 0) {
              const totalFormatted = stackTotal >= 1000 ? `${(stackTotal / 1000).toFixed(1)}K` : stackTotal.toFixed(0);
              tooltip += `<span style="color:#FF5252">●</span> HT Total: <b>${totalFormatted} kWh</b><br/>`;
            }

            // Show line chart data (billing)
            const linePoints = this.points.filter((p) => p.series.type === 'line');
            linePoints.forEach((point) => {
              let value;
              if (point.y >= 1000000) {
                value = `${(point.y / 1000000).toFixed(1)}M`;
              } else if (point.y >= 1000) {
                value = `${(point.y / 1000).toFixed(0)}K`;
              } else {
                value = point.y.toFixed(0);
              }
              const currencySuffix = billingCurrency ? ` ${billingCurrency}` : '';
              const sourceLabel = point.point.billSourceLabel
                ? ` (${point.point.billSourceLabel})`
                : '';
              tooltip += `<span style="color:${point.color}">●</span> Monthly Bill${sourceLabel}: <b>${value}${currencySuffix}</b><br/>`;
            });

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
          line: {
            lineWidth: 3,
            dataLabels: {
              enabled: true,
              useHTML: true,
              crop: false,
              overflow: 'allow',
              y: -18,
              formatter() {
                if (!this.point.billSourceIcon) return '';
                return `<span style="color:#FF5252;font-size:11px;">
                  <i class="${this.point.billSourceIcon}"></i>
                </span>`;
              },
            },
            marker: {
              radius: 4,
              states: {
                hover: {
                  radius: 6,
                },
              },
            },
          },
        },
        series: this.chartData,
      };

      return this.mergeWithTheme(baseOptions);
    },

    /**
     * Calculate YTD totals for all metrics
     */
    ytdTotals() {
      if (!this.hasValidData) {
        return {
          ht: 0,
          lt: 0,
          transformerLoss: 0,
          ltConsumption: 0,
          dgGeneration: 0,
          solarGeneration: 0,
          totalEnergy: 0,
        };
      }

      return this.sortedMonthlyData.reduce((totals, month) => {
        // Calculate monthly total inline to avoid circular dependency
        const monthlyTotal = (month.sources?.lt || 0) + (month.sources?.dg || 0) + (month.sources?.solar || 0);
        const monthlyLoss = month.meterReadings?.transformerLoss || 0;

        return {
          ht: totals.ht + (month.meterReadings?.ht || 0),
          lt: totals.lt + (month.meterReadings?.lt || 0),
          transformerLoss: totals.transformerLoss + monthlyLoss,
          ltConsumption: totals.ltConsumption + (month.sources?.lt || 0),
          dgGeneration: totals.dgGeneration + (month.sources?.dg || 0),
          solarGeneration: totals.solarGeneration + (month.sources?.solar || 0),
          totalEnergy: totals.totalEnergy + monthlyTotal,
        };
      }, {
        ht: 0,
        lt: 0,
        transformerLoss: 0,
        ltConsumption: 0,
        dgGeneration: 0,
        solarGeneration: 0,
        totalEnergy: 0,
      });
    },

    /**
     * Calculate average monthly consumption
     */
    averageMonthlyConsumption() {
      if (!this.hasValidData || this.monthsWithData === 0) return 'N/A';

      const avgConsumption = this.ytdTotals.ltConsumption / this.monthsWithData;
      return `${this.formatNumber(avgConsumption, 0)} kWh`;
    },

    /**
     * Calculate average transformer loss
     */
    averageTransformerLoss() {
      if (!this.hasValidData || this.monthsWithData === 0) return 'N/A';

      const avgLoss = this.ytdTotals.transformerLoss / this.monthsWithData;
      return `${this.formatNumber(avgLoss, 0)} kWh`;
    },

    /**
     * Calculate average transformer loss percentage
     */
    averageLossPercentage() {
      if (this.ytdTotals.ht === 0) return 'N/A';

      const percentage = (this.ytdTotals.transformerLoss / this.ytdTotals.ht) * 100;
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

    /**
     * Calculate overall efficiency
     */
    overallEfficiency() {
      if (this.ytdTotals.ht === 0) return 'N/A';

      const efficiency = (this.ytdTotals.lt / this.ytdTotals.ht) * 100;
      return `${efficiency.toFixed(1)}%`;
    },

    /**
     * Count months with data
     */
    monthsWithData() {
      if (!this.hasValidData) return 0;

      return this.sortedMonthlyData.filter((month) => month.meterReadings
        && (month.meterReadings.ht > 0 || month.meterReadings.lt > 0
         || month.sources.lt > 0 || month.sources.dg > 0 || month.sources.solar > 0)).length;
    },
  },

  mounted() {
    this._resizeObserver = new ResizeObserver(() => {
      this.$nextTick(() => {
        const chartEl = this.$el.querySelector('.chart-wrapper');
        if (chartEl && chartEl.__vue__ && chartEl.__vue__.chart) {
          chartEl.__vue__.chart.reflow();
        }
        // Also try via the highcharts component ref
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
     * Get abbreviated month label
     */
    getMonthLabel(monthName) {
      if (!monthName) return '';
      return monthName.substring(0, 3);
    },

    /**
     * Calculate monthly transformer loss
     * Implements Requirements 4.4: monthly loss calculations
     */
    calculateMonthlyTransformerLoss(month) {
      if (!month.meterReadings
          || month.meterReadings.ht == null
          || month.meterReadings.lt == null) {
        return 0;
      }

      return month.meterReadings.ht - month.meterReadings.lt;
    },

    /**
     * Calculate total energy for a month
     */
    calculateMonthlyTotal(month) {
      if (!month.sources) return 0;

      const lt = month.sources.lt || 0;
      const dg = month.sources.dg || 0;
      const solar = month.sources.solar || 0;

      return lt + dg + solar;
    },

    /**
     * Format numbers with appropriate decimal places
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
.ytd-trends-compact {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.ytd-data-display {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.ytd-summary {
  flex-shrink: 0;
  margin-bottom: 8px;
}

.ytd-stat {
  text-align: center;
  padding: 6px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  margin-bottom: 6px;
}

.ytd-value {
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1;
  color: var(--text-primary);
}

.ytd-ht-value {
  color: var(--color-danger);
}

.ytd-lt-value {
  color: var(--color-primary);
}

.ytd-loss-value {
  color: var(--color-warning);
}

.ytd-label {
  color: var(--text-secondary);
  font-size: 0.7rem;
  font-weight: 500;
}

.ytd-stat.clickable {
  cursor: pointer;
}

.ytd-stat.inactive {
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
  min-height: 120px;
}

.chart-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
  text-align: center;
}

.no-data-message {
  text-align: center;
  padding: 15px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.key-metrics {
  flex-shrink: 0;
  margin-top: 4px;
}

.metric-small {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 3px 5px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-light);
  border-radius: 4px;
  margin-bottom: 2px;
}

.metric-label {
  font-size: 0.7rem;
  color: var(--text-secondary);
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

/* Responsive adjustments */
@media (max-width: 768px) {
  .ytd-stat {
    padding: 6px;
    margin-bottom: 6px;
  }

  .ytd-value {
    font-size: 0.9rem;
  }

  .ytd-label {
    font-size: 0.7rem;
  }

  .chart-section {
    min-height: 160px;
  }

  .chart-wrapper {
    min-height: 140px;
  }

  .metric-small {
    padding: 4px 6px;
    margin-bottom: 3px;
  }

  .metric-label,
  .metric-value {
    font-size: 0.7rem;
  }
}
</style>
