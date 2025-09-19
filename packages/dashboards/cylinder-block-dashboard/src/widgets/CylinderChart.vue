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
    actualAboveTarget() {
      // For series: Actual >= Target (normal + capped)
      return this.actualValues.map((val, idx) => {
        const target = this.targetsValues[idx] || 0;
        if (target > 0 && val > 1.5 * target) {
          // Abnormal spike: cap at target, mark as null here, handled separately in outlier series
          return { y: null };
        }
        return val >= target ? { y: val, color: '#28a745' } : { y: null };
      });
    },
    actualBelowTarget() {
      // For series: Actual < Target
      return this.actualValues.map((val, idx) => {
        const target = this.targetsValues[idx] || 0;
        if (target > 0 && val > 1.5 * target) {
          return { y: null }; // exclude from below-target series
        }
        return val < target ? { y: val, color: '#ffc107' } : { y: null };
      });
    },
    actualOutlier() {
      // For series: Actual > 1.5 × Target
      return this.actualValues.map((val, idx) => {
        const target = this.targetsValues[idx] || 0;
        if (target > 0 && val > 1.5 * target) {
          return { y: target, color: '#dc3545', realValue: val }; // cap display at target
        }
        return { y: null };
      });
    },
    hasOutliers() {
      return this.actualValues.some((val, idx) => {
        const target = this.targetsValues[idx] || 0;
        return target > 0 && val > 1.5 * target;
      });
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
  methods: {
    updateChart(newData) {
      if (this.$refs.chartComponent?.chart && newData) {
        const { chart } = this.$refs.chartComponent;

        chart.series[0].setData(this.actualAboveTarget, false);
        chart.series[1].setData(this.actualBelowTarget, false);

        if (this.hasOutliers) {
          if (chart.series.length === 3) {
            // Insert new outlier series before target
            chart.addSeries({
              name: 'Actual JPH (Outlier >1.5x)',
              type: 'column',
              data: this.actualOutlier,
            }, false);
          } else {
            // Update existing outlier series
            chart.series[2].setData(this.actualOutlier, false);
          }
          chart.series[chart.series.length - 1].setData(this.targetsValues, true);
        } else {
          // Remove outlier if present
          if (chart.series.length === 4) {
            chart.series[2].remove(false);
          }
          chart.series[2].setData(this.targetsValues, true);
        }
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
      const series = [
        {
          name: 'Actual JPH (>= Target)',
          grouping: false,
          type: 'column',
          data: this.actualAboveTarget,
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
          data: this.actualBelowTarget,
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
      ];
      if (this.hasOutliers) {
        series.splice(2, 0, {
          name: 'Actual JPH (Outlier >1.5x)',
          grouping: false,
          type: 'column',
          data: this.actualOutlier,
          color: '#dc3545',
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
        });
      }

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
        series,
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
