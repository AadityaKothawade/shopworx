<template>
  <div class="bar-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div class="chart-container">
      <highcharts :options="chartOptions" class="highcharts-container"></highcharts>
    </div>
  </div>
</template>

<script>
import chartTheme from '../mixins/chartTheme';

export default {
  name: 'BarChart',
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
    horizontal: {
      type: Boolean,
      default: false,
    },
    stacked: {
      type: Boolean,
      default: false,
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
    chartData() {
      // Handle different data formats
      if (this.data.length > 0 && typeof this.data[0] === 'object' && 'name' in this.data[0] && 'value' in this.data[0]) {
        // Simple format: [{ name: 'A', value: 10 }]
        return this.data;
      } if (this.data.length > 0 && Array.isArray(this.data[0].data)) {
        // Series format: [{ name: 'Series1', data: [1,2,3] }]
        const categories = this.categories.length > 0 ? this.categories
          : Array.from({ length: this.data[0].data.length }, (_, i) => `Item ${i + 1}`);

        return this.data.flatMap((series, seriesIndex) => series.data.map((value, dataIndex) => ({
          name: categories[dataIndex] || `Item ${dataIndex + 1}`,
          value,
          color: series.color || this.colors[seriesIndex] || '#00508f',
        })));
      }
      return [];
    },

    chartSeries() {
      if (this.data.length > 0 && Array.isArray(this.data[0].data)) {
        // Multiple series format
        return this.data.map((series, index) => ({
          name: series.name || `Series ${index + 1}`,
          data: series.data || [],
          color: series.color || this.colors[index] || '#00508f',
        }));
      }
      // Single series format
      return [{
        name: 'Data',
        data: this.chartData.map((item) => item.value),
        color: this.colors[0] || '#00508f',
      }];
    },

    chartCategories() {
      if (this.categories && this.categories.length > 0) {
        return this.categories;
      }

      if (this.chartData.length > 0) {
        return this.chartData.map((item) => item.name);
      }

      return [];
    },

    chartOptions() {
      const baseOptions = {
        chart: {
          type: this.horizontal ? 'bar' : 'column',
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
              return this.value >= 1000 ? `${(this.value / 1000).toFixed(0)}K` : this.value;
            },
          },
          stackLabels: this.stacked ? {
            enabled: true,
            style: {
              fontWeight: 'bold',
              fontSize: '10px',
            },
          } : undefined,
        },
        legend: {
          enabled: this.showLegend && this.chartSeries.length > 1,
          align: 'center',
          verticalAlign: 'bottom',
        },
        tooltip: {
          shared: this.stacked,
          formatter() {
            if (this.points) {
              // Stacked chart
              let tooltip = `<b>${this.x}</b><br/>`;
              let total = 0;
              this.points.forEach((point) => {
                const value = point.y >= 1000 ? `${(point.y / 1000).toFixed(1)}K` : point.y.toFixed(0);
                tooltip += `<span style="color:${point.color}">●</span> ${
                  point.series.name}: <b>${value}</b><br/>`;
                total += point.y;
              });
              const totalFormatted = total >= 1000 ? `${(total / 1000).toFixed(1)}K` : total.toFixed(0);
              tooltip += `<b>Total: ${totalFormatted}</b>`;
              return tooltip;
            }
            // Single series
            const value = this.y >= 1000 ? `${(this.y / 1000).toFixed(1)}K` : this.y.toFixed(0);
            return `<b>${this.x}</b><br/>${this.series.name}: <b>${value}</b>`;
          },
        },
        plotOptions: {
          column: {
            stacking: this.stacked ? 'normal' : null,
            dataLabels: {
              enabled: false,
            },
            borderWidth: 0,
          },
          bar: {
            stacking: this.stacked ? 'normal' : null,
            dataLabels: {
              enabled: false,
            },
            borderWidth: 0,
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
.bar-chart {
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
