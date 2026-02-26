<template>
  <highcharts ref="chartComponent" :options="getChartOptions()" :key="uuid" style="height: 100%;" />
</template>

<script>
export default {
  props: {
    theme: { type: String, default: 'light' },
    actual: { type: Array, required: true },
    target: { type: Array, required: true },
    machines: { type: Array, required: true },
  },
  data() {
    return {
      fontSizeMultiplier: Math.min(Math.max(window.innerWidth / 1920, 0.8), 1.2),
      uuid: '',
    };
  },
  computed: {
    textColor() {
      return this.theme === 'dark' ? 'white' : 'black';
    },
    chartData() {
      return { actual: this.actual, target: this.target };
    },
    actualAboveTarget() {
      return this.actual.map((val, idx) => {
        const target = this.target[idx] || 0;
        if (target > 0 && val > 1.5 * target) return { y: null };
        return val >= target ? { y: val, color: '#28a745' } : { y: null };
      });
    },
    actualBelowTarget() {
      return this.actual.map((val, idx) => {
        const target = this.target[idx] || 0;
        if (target > 0 && val > 1.5 * target) return { y: null };
        return val < target ? { y: val, color: '#ffc107' } : { y: null };
      });
    },
    actualOutlier() {
      return this.actual.map((val, idx) => {
        const target = this.target[idx] || 0;
        if (target > 0 && val > 1.5 * target) {
          return { y: target, color: '#dc3545', realValue: val };
        }
        return { y: null };
      });
    },
    hasOutliers() {
      return this.actual.some((val, idx) => {
        const target = this.target[idx] || 0;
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
            chart.addSeries({
              name: 'Actual JPH (Outlier >1.5x)',
              type: 'column',
              data: this.actualOutlier,
              color: '#dc3545',
            }, false);
          } else {
            chart.series[2].setData(this.actualOutlier, false);
          }
          chart.series[chart.series.length - 1].setData(this.target, true);
        } else {
          if (chart.series.length === 4) {
            chart.series[2].remove(false);
          }
          chart.series[2].setData(this.target, true);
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
      const commonDataLabel = {
        enabled: true,
        crop: false,
        overflow: 'none',
        allowOverlap: false,
        inside: true,
        format: '{y}',
        verticalAlign: 'bottom',
        style: {
          fontSize: `${2.5 * this.fontSizeMultiplier}vw`,
          fontWeight: 'bold',
          color: this.textColor,
        },
      };
      const series = [
        {
          name: 'Actual JPH (>= Target)', grouping: false, type: 'column', data: this.actualAboveTarget, color: '#28a745', dataLabels: commonDataLabel,
        },
        {
          name: 'Actual JPH (< Target)', grouping: false, type: 'column', data: this.actualBelowTarget, color: '#ffc107', dataLabels: commonDataLabel,
        },
        {
          name: 'Target JPH',
          type: 'line',
          data: this.target,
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
            allowOverlap: false,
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
          type: 'column',
          data: this.actualOutlier,
          dataLabels: commonDataLabel,
          color: '#dc3545',
        });
      }
      return {
        chart: {
          spacingTop: 50,
          type: 'column',
          style: {
            fontFamily: 'Poppins, sans-serif',
          },
          backgroundColor: this.theme === 'dark' ? '#0a1931' : '#fff',
        },
        title: {
          text: '',
          style: { color: this.textColor, fontSize: `${1.6 * this.fontSizeMultiplier}vw` },
        },
        xAxis: {
          categories: this.machines,
          labels: {
            rotation: -40,
            style: {
              color: this.textColor,
              fontSize: `${1.7 * this.fontSizeMultiplier}vw`,
              textAlign: 'right',
            },
          },
        },
        yAxis: {
          title: { text: 'Production Count', style: { color: this.textColor, fontSize: `${1.4 * this.fontSizeMultiplier}vw` } },
          labels: { style: { color: this.textColor, fontSize: `${1.4 * this.fontSizeMultiplier}vw` } },
          gridLineColor: 'transparent',
          min: 0,
          max: Math.max(
            ...this.actualAboveTarget.map((d) => d.y || 0),
            ...this.actualBelowTarget.map((d) => d.y || 0),
            ...this.actualOutlier.map((d) => d.y || 0),
            ...(
              this.chartData.target && this.chartData.target.length
                ? this.chartData.target
                : [0]
            ),
            15,
          ),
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
