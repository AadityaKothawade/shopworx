<template>
  <div :class="['chart-container', themeClass]">
    <highcharts ref="chartComponent" :options="getChartOptions()"></highcharts>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

export default {
  props: {
    station: {
      type: String,
      required: false,
    },
    theme: {
      type: String,
      default: 'light',
    },
  },
  data() {
    return {
      fontSizeMultiplier: Math.min(Math.max(window.innerWidth / 1920, 0.8), 1.2),
    };
  },
  computed: {
    ...mapState('cylinderblockdashboard', ['maxValue', 'minValue', 'maxMachine', 'minMachine', 'lastValue', 'lastMachineName']),
    ...mapGetters('cylinderblockdashboard', ['getJPHData', 'getShiftHours']),
    themeClass() {
      return this.theme === 'dark' ? 'dark-theme' : 'light-theme';
    },
    textColor() {
      return this.theme === 'dark' ? 'white' : 'black';
    },
    chartData() {
      return {
        actual: [this.lastValue, this.maxValue, this.minValue],
        target: [14, 14, 14],
        stationLabels: [this.lastMachineName, this.maxMachine.slice(0, 3).join(', '), this.minMachine.slice(0, 3).join(', ')],
      };
    },
    getMachines() {
      return [
        'O/P', 'LEAD', 'BOTTNECK',
      ];
    },
  },
  watch: {
    chartData: {
      handler(newData) {
        if (newData) {
          this.updateChart(newData);
        }
      },
      deep: true,
    },
  },
  mounted() {
    window.addEventListener('resize', this.resizeChart);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart);
  },
  /* eslint-disable */
  methods: {
    updateChart(newData) {
      if (this.$refs.chartComponent?.chart) {
        const { chart } = this.$refs.chartComponent;
        chart.series[0].setData(newData.actual.length ? newData.actual : [null], false);
        chart.series[1].setData(newData.target.length ? newData.target : [null], true);
        chart.reflow();
      }
    },
    resizeChart() {
      this.fontSizeMultiplier = Math.min(Math.max(window.innerWidth / 1920, 0.8), 1.2);
      this.$nextTick(() => {
        if (this.$refs.chartComponent?.chart) {
          this.$refs.chartComponent.chart.reflow();
        }
      });
    },
    getChartOptions() {
      const customLabels = this.chartData.stationLabels;
      return {
        chart: {
          type: 'column',
          style: {
            fontFamily: 'Poppins, sans-serif',
          },
          backgroundColor: this.theme === 'dark' ? '#0a1931' : '#fff',
          events: {
            load: function onChartLoad() {
              this.chartInstance = this;
            },
          },
        },
        customLabels,
        title: {
          text: '',
          style: { color: this.textColor, fontSize: `${1.6 * this.fontSizeMultiplier}vw` },
        },
        xAxis: {
          categories: this.getMachines,
          labels: { rotation: -40, style: { color: this.textColor, fontSize: `${1.2 * this.fontSizeMultiplier}vw`, textAlign: 'right' } },
        },
        yAxis: {
          title: { text: 'Summary', style: { color: this.textColor, fontSize: `${1.4 * this.fontSizeMultiplier}vw` } },
          labels: { style: { color: this.textColor, fontSize: `${1.5 * this.fontSizeMultiplier}vw` } },
          gridLineColor: 'transparent',
          min: 0,
          max: Math.max(...this.chartData.actual, ...this.chartData.target, 15),
          // tickInterval: 5,
          endOnTick: true,
          showLastLabel: true,
        },
        legend: {
          itemStyle: { color: this.textColor, fontSize: `${0.9 * this.fontSizeMultiplier}vw` },
          floating: false,
        },
        series: [
          {
            name: 'Actual JPH (>= Target)',
            showInLegend: false,
            grouping: false,
            type: 'column',
            data: this.chartData.actual.map((value, index) =>
              value >= this.chartData.target[index]
                ? { y: value, color: '#28a745' }
                : { y: null }
            ),
            color: '#28a745',
            dataLabels: {
              enabled: true,
              useHTML: true,
              formatter: function () {
                const index = this.point.index;
                const names = (this.series.chart.options.customLabels?.[index] || '').split(',');
                const fontSize = this.series.chart.options.chart.fontSizeMultiplier;

                const nameHtml = names
                  .map(name => `<div style="font-size:${1.4 * fontSize}vw; margin-bottom: 0.2vw;">${name.trim()}</div>`)
                  .join('');

                return `
                  <div style="text-align:center;">
                    ${nameHtml}
                    <div style="font-weight:bold; font-size:${2.2 * fontSize}vw; color: white;">${this.y}</div>
                  </div>
                `;
              },
              verticalAlign: 'top',   
              y: -10,                
              inside: true,

              style: {
                textOutline: 'none',
                fontWeight: 'bold',
                color: this.textColor,
              },
            },
          },
          {
            name: 'Actual JPH (< Target)',
            showInLegend: false,
            grouping: false,
            type: 'column',
            data: this.chartData.actual.length
              ? this.chartData.actual.map((value, index) =>
                value < this.chartData.target[index]
                  ? { y: value, color: '#ff3d00' }
                  : { y: null }
              )
              : Array(this.getMachines.length).fill({ y: null }),
            color: '#ff3d00',
            dataLabels: {
              enabled: true,
              useHTML: true,
              formatter: function () {
                const index = this.point.index;
                const names = (this.series.chart.options.customLabels?.[index] || '').split(',');
                const fontSize = this.series.chart.options.chart.fontSizeMultiplier;

                const nameHtml = names
                  .map(name => `<div style="font-size:${1.4 * fontSize}vw">${name.trim()}</div>`)
                  .join('');

                return `
                  <div style="text-align:center;">
                    <div style="font-weight:bold; font-size:${2.2 * fontSize}vw">${this.y}</div>
                    ${nameHtml}
                  </div>
                `;
              },
              verticalAlign: 'top',
              y: -70,
              inside: false,
              style: {
                textOutline: 'none',
                fontWeight: 'bold',
                color: this.textColor,
              },
            },
          },
        ],
      };
    },
  },
};
</script>

<style scoped>
.chart-container {
  height: 100%;
  width: 100%;
  display: grid;
}
</style>
