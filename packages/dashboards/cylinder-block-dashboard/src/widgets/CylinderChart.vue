<template>
  <div :class="['chart-container', themeClass]">
    <highcharts ref="chartComponent" :options="getChartOptions()"
      :key="uuid" style="height: 100%;">
    </highcharts>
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
      uuid: '',
    };
  },
  computed: {
    ...mapState('cylinderblockdashboard', ['targetsValues', 'machineValues', 'actualValues']),
    ...mapGetters('cylinderblockdashboard', ['getJPHData', 'getShiftHours']),
    themeClass() {
      return this.theme === 'dark' ? 'dark-theme' : 'light-theme';
    },
    textColor() {
      return this.theme === 'dark' ? 'white' : 'black';
    },
    chartData() {
      return {
        actual: this.actualValues,
        target: this.targetsValues,
      };
    },
    getMachines() {
      return this.machineValues;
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
  methods: {
    updateChart(newData) {
      this.uuid = this.createUUID();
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
      this.uuid = this.createUUID();
      return {
        chart: {
          spacingTop: 50,
          type: 'column',
          style: {
            fontFamily: 'Poppins, sans-serif',
          },
          backgroundColor: this.theme === 'dark' ? '#0a1931' : '#ffffff',
          events: {
            load: function onChartLoad() {
              this.chartInstance = this;
            },
          },
        },
        title: {
          text: '',
          style: { color: this.textColor, fontSize: `${1.6 * this.fontSizeMultiplier}vw` },
        },
        xAxis: {
          categories: this.getMachines,
          labels: {
            rotation: -40, // 👈 rotate labels vertically (like a cross)
            style: {
              color: this.textColor,
              fontSize: `${1.7 * this.fontSizeMultiplier}vw`,
              textAlign: 'right', // 👌 ensures proper alignment at -90
            },
          },
        },
        yAxis: {
          title: { text: 'Production Count', style: { color: this.textColor, fontSize: `${1.4 * this.fontSizeMultiplier}vw` } },
          labels: { style: { color: this.textColor, fontSize: `${1.4 * this.fontSizeMultiplier}vw` } },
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
            grouping: false,
            type: 'column',
            data: this.chartData.actual.length
              ? this.chartData.actual.map((value, index) => (value >= this.chartData.target[index] ? { y: value, color: '#28a745' } : { y: null })) : Array(this.getMachines.length).fill({ y: null }),
            color: '#28a745',
            dataLabels: {
              enabled: true,
              crop: false,
              overflow: 'none',
              allowOverlap: false, // ✅ force labels to show even if overlapping
              verticalAlign: 'bottom',
              format: '{y}',
              inside: true,
              style: {
                fontSize: `${2.5 * this.fontSizeMultiplier}vw`,
                fontWeight: 'bold',
                color: this.textColor,
              },
            },
          },
          {
            name: 'Actual JPH (< Target)',
            grouping: false,
            type: 'column',
            data: this.chartData.actual.length
              ? this.chartData.actual.map((value, index) => (value < this.chartData.target[index] ? { y: value, color: '#ffc107' } : { y: null })) : Array(this.getMachines.length).fill({ y: null }),
            color: '#ffc107',
            dataLabels: {
              enabled: true,
              crop: false,
              overflow: 'none',
              allowOverlap: false,
              verticalAlign: 'bottom',
              format: '{y}',
              inside: true,
              style: {
                fontSize: `${2.4 * this.fontSizeMultiplier}vw`,
                fontWeight: 'bold',
                color: this.textColor,
              },
            },
          },
          {
            name: 'Target JPH',
            type: 'line',
            data: this.chartData.target.length
              ? this.chartData.target
              : Array(this.getMachines.length).fill(null),
            color: this.theme === 'dark' ? '#fff' : '#000',
            lineWidth: 3,
            marker: {
              enabled: true,
              symbol: 'circle',
              radius: 5,
              fillColor: this.theme === 'dark' ? '#fff' : '#000',
            },
            dataLabels: {
              enabled: true,
              crop: false,
              overflow: 'none',
              allowOverlap: false, // ✅ force labels to show even if overlapping
              verticalAlign: 'bottom',
              y: -12,
              inside: false,
              format: '{y}',
              style: {
                fontSize: `${2.4 * this.fontSizeMultiplier}vw`,
                fontWeight: 'bold',
                color: '#6c757d',
                textOutline: 'none',
              },
            },
          },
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
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, replacer);
      this.uuid = uuid;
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
