<template>
  <highcharts ref="chartComponent" :options="getChartOptions()"
    :key="uuid" style="height: 100%;">
  </highcharts>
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
      uuid: '',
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
          this.uuid = this.createUUID();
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
      this.uuid = this.createUUID();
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
          style: { color: this.textColor, fontSize: `${2.6 * this.fontSizeMultiplier}vw` },
        },
        xAxis: {
          categories: this.getMachines,
          labels: { rotation: -40, style: { color: this.textColor, fontSize: `${1.6 * this.fontSizeMultiplier}vw`, textAlign: 'right' } },
        },
        yAxis: {
          title: { text: 'Summary', style: { color: this.textColor, fontSize: `${1.2 * this.fontSizeMultiplier}vw` } },
          labels: { style: { color: this.textColor, fontSize: `${1.5 * this.fontSizeMultiplier}vw` } },
          gridLineColor: 'transparent',
          min: 0,
          max: Math.max(...this.chartData.actual, ...this.chartData.target, 15),
          // tickInterval: 5,
          endOnTick: true,
          showLastLabel: true,
        },
        legend: {
          itemStyle: { color: this.textColor, fontSize: `${1.9 * this.fontSizeMultiplier}vw` },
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
              inside: true,
              y: -10,

              style: {
                textOutline: 'none',
                fontWeight: 'bold',
                color: this.textColor,
                fontSize: '1.2vw',
              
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
                  ? { y: value, color: '#ffc107' }
                  : { y: null }
              )
              : Array(this.getMachines.length).fill({ y: null }),
            color: '#ffc107',
            dataLabels: {
              enabled: true,
              useHTML: false,
              inside: true,
              
              verticalAlign: 'top',
              y: -20,
              inside: false,
              style: {
                textOutline: 'none',
                fontWeight: 'bold',
                color: this.textColor,
                fontSize: '1.2vw', 
              },
            },
          },
          {
            name: 'Machine Labels',
            type: 'column',
            color: 'transparent',
            linkedTo: null,
            data: this.getMachines.map(() => ({ y: 0.1 })), // ✅ fixed low value
            // data: this.chartData.actual.map((value, index) => ({ y: value })),
            dataLabels: {
              enabled: true,
              useHTML: true,          // ✅ Allows custom HTML
              inside: false,
              crop: false,            // ✅ Prevents cutting off
              overflow: 'allow',      // ✅ Ensures visibility
              y: 0,                 // ✅ Position below the column
              style: {
                color: '#F00',
                fontWeight: 'bold',
                fontSize: '1.2vw',
                textOutline: 'none',
              },
              formatter: function () {
                const index = this.point.index;
                const label = this.series.chart.options.customLabels?.[index] || '';

                // ✅ Split the label into words and display one below another
                return label
                  .split(' ') // split by space between words
                  .map(word => `<div style="margin-bottom:1px;">${word}</div>`)
                  .join('');
              }
            },
            showInLegend: false,
          }
        ],
      };
    },
    createUUID() {
      let dt = new Date().getTime();
      const replacer = (c) => {
        const r = Math.floor((dt + Math.random() * 16) % 16);
        dt = Math.floor(dt / 16);
        if (c === 'x') {
          return r.toString(16);
        }
        return ((r % 4) + 8).toString(16);
      };
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, replacer);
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
