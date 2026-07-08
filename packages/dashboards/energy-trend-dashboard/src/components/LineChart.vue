<template>
  <div class="line-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div class="chart-container">
      <highcharts :options="chartOptions" class="highcharts-container"></highcharts>
    </div>
  </div>
</template>

<script>
import chartTheme from '../mixins/chartTheme';

export default {
  name: 'LineChart',
  mixins: [chartTheme],
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      required: true,
    },
    categories: {
      type: Array,
      default: () => [],
    },
    showLegend: {
      type: Boolean,
      default: true,
    },
    colors: {
      type: Array,
      default: () => ['#00508f', '#55bd3a', '#f7b731', '#dc3545', '#27b6cf'],
    },
    options: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {};
  },
  computed: {
    chartSeries() {
      if (!this.data || this.data.length === 0) return [];

      // Handle different data formats
      if (this.data[0] && typeof this.data[0] === 'object' && 'data' in this.data[0]) {
        // Series format: [{ name: 'Series1', data: [1,2,3] }]
        return this.data.map((s, index) => ({
          name: s.name || `Series ${index + 1}`,
          data: s.data || [],
          color: s.color || this.colors[index] || '#00508f',
        }));
      }
      // Simple array format: [1,2,3]
      return [{
        name: 'Data',
        data: this.data,
        color: this.colors[0] || '#00508f',
      }];
    },

    chartCategories() {
      if (this.categories && this.categories.length > 0) {
        return this.categories;
      }

      // Generate default labels based on data length
      const dataLength = this.chartSeries[0]?.data.length || 0;
      return Array.from({ length: dataLength }, (_, i) => `${i + 1}`);
    },

    chartOptions() {
      const baseOptions = {
        chart: {
          type: 'line',
          height: this.options.height || null,
        },
        title: {
          text: null,
        },
        xAxis: {
          categories: this.chartCategories,
        },
        yAxis: {
          title: {
            text: null,
          },
          labels: {
            formatter() {
              return this.axis.defaultLabelFormatter.call(this);
            },
          },
        },
        legend: {
          enabled: this.showLegend && this.chartSeries.length > 1,
          align: 'center',
          verticalAlign: 'bottom',
        },
        tooltip: {
          shared: true,
          formatter() {
            let tooltip = `<b>${this.x}</b><br/>`;
            this.points.forEach((point) => {
              tooltip += `<span style="color:${point.color}">●</span> ${
                point.series.name}: <b>${point.y}</b><br/>`;
            });
            return tooltip;
          },
        },
        plotOptions: {
          line: {
            lineWidth: 2,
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
        series: this.chartSeries,
      };

      return this.mergeWithTheme(baseOptions);
    },
  },
  methods: {
    formatValue(value) {
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(0);
    },
  },
};
</script>

<style scoped>
.line-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-title {
  text-align: center;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 15px;
  font-size: 1rem;
}

.chart-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.highcharts-container {
  flex: 1;
  min-height: 200px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .highcharts-container {
    min-height: 150px;
  }
}

@media (max-width: 576px) {
  .highcharts-container {
    min-height: 120px;
  }
}
</style>
