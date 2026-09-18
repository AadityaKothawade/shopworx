<template>
  <div class="pie-chart">
    <div v-if="title" class="chart-title">{{ title }}</div>
    <div class="chart-container">
      <highcharts :options="chartOptions" class="highcharts-container"></highcharts>
    </div>
  </div>
</template>

<script>
import chartTheme from '../mixins/chartTheme';

export default {
  name: 'PieChart',
  mixins: [chartTheme],
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      required: true,
      validator: (value) => Array.isArray(value) && value.every((item) => typeof item === 'object'
          && 'name' in item
          && 'value' in item),
    },
    showPercentages: {
      type: Boolean,
      default: true,
    },
    colors: {
      type: Array,
      default: () => ['#354493', '#FFC107', '#21C77C', '#FF5252', '#01C1E2'],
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
    total() {
      return this.data.reduce((sum, item) => sum + item.value, 0);
    },

    formattedTotal() {
      return this.formatValue(this.total);
    },

    chartData() {
      return this.data.map((item, index) => ({
        name: item.name,
        y: item.value,
        color: item.color || this.colors[index] || '#ccc',
      }));
    },

    chartOptions() {
      return {
        chart: {
          type: 'pie',
          backgroundColor: 'transparent',
          height: this.options.height || null,
        },
        title: {
          text: null,
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: 'rgba(53, 68, 147, 0.18)',
          borderRadius: 4,
          shadow: false,
          style: {
            fontSize: '12px',
          },
          formatter() {
            const percentage = ((this.y / this.total) * 100).toFixed(1);
            const value = this.y >= 1000 ? `${(this.y / 1000).toFixed(1)}K` : this.y.toFixed(0);
            return `<b>${this.point.name}</b><br/>`
                   + `Value: <b>${value}</b><br/>`
                   + `Percentage: <b>${percentage}%</b>`;
          },
        },
        plotOptions: {
          pie: {
            allowPointSelect: true,
            cursor: 'pointer',
            dataLabels: {
              enabled: this.showPercentages,
              format: '<b>{point.name}</b>: {point.percentage:.1f}%',
              style: {
                fontSize: '11px',
                color: '#17364d',
              },
            },
            showInLegend: true,
            size: '80%',
          },
        },
        legend: {
          enabled: true,
          align: 'right',
          verticalAlign: 'middle',
          layout: 'vertical',
          itemStyle: {
            fontSize: '11px',
            color: '#495057',
          },
          labelFormatter() {
            const value = this.y >= 1000 ? `${(this.y / 1000).toFixed(1)}K` : this.y.toFixed(0);
            return `${this.name}: ${value}`;
          },
        },
        series: [{
          name: 'Data',
          colorByPoint: true,
          data: this.chartData,
        }],
        credits: {
          enabled: false,
        },
      };
    },
  },
  methods: {
    calculatePercentage(value) {
      return this.total > 0 ? (value / this.total) * 100 : 0;
    },

    formatValue(value) {
      if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toFixed(0);
    },
  },
};
</script>

<style scoped>
.pie-chart {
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
