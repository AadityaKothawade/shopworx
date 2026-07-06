<template>
  <div ref="container" class="gauge-container">
    <highcharts :options="options" ref="gauge" />
  </div>
</template>

<script>
export default {
  name: 'GaugeChart',
  props: {
    actual: {
      type: Number,
      required: true,
    },
  },
  computed: {
    isDark() {
      return this.$vuetify.theme.dark;
    },
    labelColor() {
      return this.isDark ? '#fff' : '#1A2E50';
    },
    labelMuted() {
      return this.isDark ? 'rgba(255,255,255,0.65)' : 'rgba(26,46,80,0.6)';
    },
    paneBackground() {
      return this.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(26,46,80,0.1)';
    },
  },
  data() {
    return {
      chart: null,
      resizeObserver: null,
      options: {
        chart: {
          type: 'solidgauge',
          height: 130,
          width: 130,
          backgroundColor: 'transparent',
          spacing: [0, 0, 0, 0],
          margin: [0, 0, 0, 0],
          plotBorderWidth: 0,
        },
        title: { text: null },
        credits: { enabled: false },
        tooltip: { enabled: false },
        pane: {
          startAngle: -225,
          endAngle: 45,
          background: [{
            backgroundColor: 'rgba(255,255,255,0.07)',
            outerRadius: '100%',
            innerRadius: '70%',
            borderWidth: 0,
            shape: 'arc',
          }],
        },
        yAxis: {
          min: 0,
          max: 100,
          lineWidth: 0,
          tickPositions: [],
        },
        plotOptions: {
          solidgauge: {
            linecap: 'round',
            stickyTracking: false,
            rounded: true,
            dataLabels: {
              enabled: true,
              useHTML: true,
              borderWidth: 0,
              y: -14,
              formatter() {
                return [
                  '<div style="text-align:center;line-height:1;">',
                  '<span style="font-size:22px;font-weight:700;color:#fff;">',
                  this.y,
                  '</span>',
                  '<span style="font-size:12px;color:rgba(255,255,255,0.65);">%</span>',
                  '</div>',
                ].join('');
              },
            },
          },
        },
        series: [{
          name: 'Value',
          color: '#00A651',
          data: [{
            radius: '100%',
            innerRadius: '70%',
            y: 0,
          }],
        }],
      },
    };
  },
  mounted() {
    this.chart = this.$refs.gauge.chart;
    this.setupResizeObserver();
    this.$nextTick(() => {
      this.resizeChart(this.chart);
      this.updateValue(this.chart, this.actual);
      this.applyTheme(this.chart);
    });
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },
  watch: {
    actual(val) {
      this.updateValue(this.chart, val);
    },
    '$vuetify.breakpoint.name': {
      handler() {
        this.resizeChart(this.chart);
      },
    },
    isDark() {
      this.applyTheme(this.chart);
    },
  },
  methods: {
    valueColor(val) {
      const value = Number(val || 0);

      if (value < 50) return '#E74C3C';
      if (value < 80) return '#F39C12';
      return '#00A651';
    },
    setupResizeObserver() {
      const { container } = this.$refs;
      if (!container) return;
      this.resizeObserver = new ResizeObserver(() => {
        if (this.chart) this.resizeChart(this.chart);
      });
      this.resizeObserver.observe(container);
    },
    applyTheme(chart) {
      const lc = this.labelColor;
      const lm = this.labelMuted;
      const pb = this.paneBackground;
      chart.update({
        pane: {
          background: [{
            backgroundColor: pb,
            outerRadius: '100%',
            innerRadius: '70%',
            borderWidth: 0,
            shape: 'arc',
          }],
        },
      }, false);
      // Update data label colors via series update
      chart.series[0].update({
        dataLabels: {
          formatter() {
            return [
              '<div style="text-align:center;line-height:1;">',
              `<span style="font-size:22px;font-weight:700;color:${lc};">`,
              this.y,
              '</span>',
              `<span style="font-size:12px;color:${lm};">%</span>`,
              '</div>',
            ].join('');
          },
        },
      }, true, false);
    },
    resizeChart(chart) {
      const bp = this.$vuetify.breakpoint.name;
      const lc = this.labelColor;
      const lm = this.labelMuted;
      let size = 120;
      let valSize = 20;
      if (bp === 'xl') {
        size = 150;
        valSize = 24;
      } else if (bp === 'lg') {
        size = 135;
        valSize = 22;
      } else if (bp === 'md') {
        size = 115;
        valSize = 18;
      } else if (bp === 'sm') {
        size = 95;
        valSize = 15;
      } else {
        size = 85;
        valSize = 13;
      }
      const pctSize = Math.round(valSize * 0.58);
      chart.update({
        chart: { height: size, width: size },
        plotOptions: {
          solidgauge: {
            dataLabels: {
              formatter() {
                return [
                  '<div style="text-align:center;line-height:1;">',
                  `<span style="font-size:${valSize}px;font-weight:700;color:${lc};">`,
                  this.y,
                  '</span>',
                  `<span style="font-size:${pctSize}px;color:${lm};">`,
                  '%</span></div>',
                ].join('');
              },
            },
          },
        },
      }, true, false);
    },
    updateValue(chart, val) {
      if (!chart || !chart.series || !chart.series[0]) return;

      const value = Number(val || 0);
      const color = this.valueColor(value);

      chart.series[0].setData([{
        radius: '100%',
        innerRadius: '70%',
        y: value,
        color,
      }], false);

      chart.series[0].update({
        color,
      }, true, false);
    },
  },
};
</script>

<style scoped>
.gauge-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
