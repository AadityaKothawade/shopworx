<template>
  <div class="energy-chart">
    <div class="chart-container">
      <highcharts :options="chartOptions" class="highcharts-container"></highcharts>
    </div>
  </div>
</template>

<script>
export default {
  name: 'EnergyChart',
  props: {
    chartType: {
      type: String,
      required: true,
      validator: (value) => ['pie', 'bar', 'line', 'column'].includes(value),
    },
    chartData: {
      type: Object,
      required: true,
    },
    options: {
      type: Object,
      default: () => ({}),
    },
  },
  computed: {
    chartOptions() {
      const chartConfig = {
        chart: {
          type: this.getHighchartsType(),
          backgroundColor: 'transparent',
          height: this.options.height || null,
        },
        title: {
          text: this.chartData.title || null,
          style: {
            fontSize: '16px',
            fontWeight: '600',
            color: '#17364d',
          },
        },
        xAxis: {
          categories: this.chartData.categories || [],
          labels: {
            style: {
              fontSize: '11px',
              color: '#60798b',
            },
          },
          lineColor: 'rgba(0, 80, 143, 0.18)',
          tickColor: 'rgba(0, 80, 143, 0.18)',
        },
        yAxis: {
          title: {
            text: this.chartData.yAxisTitle || null,
          },
          labels: {
            style: {
              fontSize: '11px',
              color: '#60798b',
            },
            formatter() {
              return this.value >= 1000 ? `${(this.value / 1000).toFixed(0)}K` : this.value;
            },
          },
          gridLineColor: 'rgba(0, 80, 143, 0.12)',
        },
        legend: {
          enabled: this.options.showLegend !== false,
          align: 'center',
          verticalAlign: 'bottom',
          itemStyle: {
            fontSize: '12px',
            color: '#495057',
          },
        },
        tooltip: {
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderColor: 'rgba(0, 80, 143, 0.18)',
          borderRadius: 4,
          shadow: false,
          style: {
            fontSize: '12px',
          },
          formatter: this.getTooltipFormatter(),
        },
        plotOptions: this.getPlotOptions(),
        series: this.chartData.series || [],
        colors: this.options.colors || ['#00508f', '#55bd3a', '#f7b731', '#dc3545', '#27b6cf'],
        credits: {
          enabled: false,
        },
      };

      // Remove xAxis and yAxis for pie charts
      if (this.chartType === 'pie') {
        delete chartConfig.xAxis;
        delete chartConfig.yAxis;
      }

      return chartConfig;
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

    this._fullscreenHandler = () => {
      setTimeout(() => {
        const hcComponents = this.$children.filter((c) => c.chart);
        hcComponents.forEach((c) => c.chart && c.chart.reflow());
      }, 100);
    };
    document.addEventListener('fullscreenchange', this._fullscreenHandler);
    document.addEventListener('webkitfullscreenchange', this._fullscreenHandler);
  },

  beforeDestroy() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    if (this._fullscreenHandler) {
      document.removeEventListener('fullscreenchange', this._fullscreenHandler);
      document.removeEventListener('webkitfullscreenchange', this._fullscreenHandler);
    }
  },

  methods: {

    getHighchartsType() {
      const typeMap = {
        pie: 'pie',
        bar: 'bar',
        line: 'line',
        column: 'column',
      };
      return typeMap[this.chartType] || 'line';
    },

    getPlotOptions() {
      const baseOptions = {
        series: {
          animation: {
            duration: 1000,
          },
        },
      };

      switch (this.chartType) {
        case 'pie':
          return {
            ...baseOptions,
            pie: {
              allowPointSelect: true,
              cursor: 'pointer',
              dataLabels: {
                enabled: this.options.showDataLabels !== false,
                format: '<b>{point.name}</b>: {point.percentage:.1f}%',
                style: {
                  fontSize: '11px',
                  color: '#17364d',
                },
              },
              showInLegend: true,
              size: '80%',
            },
          };
        case 'bar':
        case 'column':
          return {
            ...baseOptions,
            [this.chartType]: {
              dataLabels: {
                enabled: this.options.showDataLabels === true,
              },
              borderWidth: 0,
            },
          };
        case 'line':
          return {
            ...baseOptions,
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
          };
        default:
          return baseOptions;
      }
    },

    getTooltipFormatter() {
      if (this.chartType === 'pie') {
        return function () {
          const percentage = ((this.y / this.total) * 100).toFixed(1);
          const value = this.y >= 1000 ? `${(this.y / 1000).toFixed(1)}K` : this.y.toFixed(0);
          return `<b>${this.point.name}</b><br/>`
                 + `Value: <b>${value}</b><br/>`
                 + `Percentage: <b>${percentage}%</b>`;
        };
      }
      return function () {
        if (this.points) {
          // Multiple series
          let tooltip = `<b>${this.x}</b><br/>`;
          this.points.forEach((point) => {
            const value = point.y >= 1000 ? `${(point.y / 1000).toFixed(1)}K` : point.y.toFixed(0);
            tooltip += `<span style="color:${point.color}">●</span> ${
              point.series.name}: <b>${value}</b><br/>`;
          });
          return tooltip;
        }
        // Single series
        const value = this.y >= 1000 ? `${(this.y / 1000).toFixed(1)}K` : this.y.toFixed(0);
        return `<b>${this.x}</b><br/>${this.series.name}: <b>${value}</b>`;
      };
    },
  },
};
</script>

<style scoped>
.energy-chart {
  width: 100%;
  height: 100%;
  min-height: 300px;
}

.chart-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.highcharts-container {
  flex: 1;
  min-height: 200px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .energy-chart {
    min-height: 250px;
  }

  .highcharts-container {
    min-height: 200px;
  }
}

@media (max-width: 576px) {
  .energy-chart {
    min-height: 200px;
  }

  .highcharts-container {
    min-height: 160px;
  }
}
</style>
