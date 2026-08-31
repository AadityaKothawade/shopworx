<template>
  <div ref="container" class="gauge-container">
    <highcharts :options="options" ref="gauge" :key="uuid" />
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
      uuid: 'uuid',
      chart: null,
      resizeObserver: null,
      resizeFrame: null,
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
              align: 'center',
              verticalAlign: 'middle',
              crop: false,
              overflow: 'allow',
              x: 0,
              y: -3,
              formatter() {
                return [
                  '<div style="display:inline-flex;align-items:baseline;',
                  'justify-content:center;line-height:1;white-space:nowrap;">',
                  '<span style="font-size:28px;font-weight:700;color:#fff;">',
                  this.y,
                  '</span>',
                  '<span style="font-size:14px;color:rgba(255,255,255,0.65);',
                  'margin-left:1px;">%</span>',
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
    if (this.resizeFrame) {
      cancelAnimationFrame(this.resizeFrame);
    }
  },
  watch: {
    actual(val) {
      this.updateValue(this.chart, val);
    },
    '$vuetify.breakpoint.name': {
      handler() {
        this.refreshChart();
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
    createUUID() {
      this.uuid = `${Date.now()}-${Math.random()}`;
    },
    refreshChart() {
      if (this.resizeFrame) {
        cancelAnimationFrame(this.resizeFrame);
      }

      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = null;
        this.createUUID();
        this.$nextTick(() => {
          if (!this.$refs.gauge) return;
          this.chart = this.$refs.gauge.chart;
          this.resizeChart(this.chart);
          this.updateValue(this.chart, this.actual);
          this.applyTheme(this.chart);
        });
      });
    },
    applyTheme(chart) {
      if (!chart || !chart.series || !chart.series[0]) return;

      const lc = this.labelColor;
      const lm = this.labelMuted;
      const pb = this.paneBackground;
      const size = Number(chart.chartWidth) || Number(chart.options.chart.width) || 130;
      const valSize = Math.max(14, Math.round(size * 0.18));
      const pctSize = Math.max(8, Math.round(valSize * 0.5));
      const labelOffset = -Math.round(size * 0.02);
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
          align: 'center',
          verticalAlign: 'middle',
          crop: false,
          overflow: 'allow',
          x: 0,
          y: labelOffset,
          formatter() {
            return [
              '<div style="display:inline-flex;align-items:baseline;',
              'justify-content:center;line-height:1;white-space:nowrap;">',
              `<span style="font-size:${valSize}px;font-weight:700;color:${lc};">`,
              this.y,
              '</span>',
              `<span style="font-size:${pctSize}px;color:${lm};margin-left:1px;">%</span>`,
              '</div>',
            ].join('');
          },
        },
      }, true, false);
    },
    resizeChart(chart) {
      if (!chart || !this.$refs.container) return;

      const lc = this.labelColor;
      const lm = this.labelMuted;
      const { container } = this.$refs;
      const parent = container.parentElement;
      const styles = window.getComputedStyle(container);
      const dashboardScale = Number(styles.getPropertyValue('--dashboard-scale')) || 1;
      const maxSize = Math.min(180, Math.max(150, 180 * dashboardScale));
      const containerWidth = container.clientWidth
        || parent?.clientWidth
        || maxSize;
      const labelHeight = parent?.querySelector('.mw-gauge-label')?.offsetHeight || 0;
      const containerHeight = parent?.clientHeight
        ? parent.clientHeight - labelHeight - 4
        : container.clientHeight
        || maxSize;
      const size = Math.max(
        90,
        Math.min(containerWidth * 0.9, containerHeight, maxSize),
      );
      const valSize = Math.max(14, Math.round(size * 0.18));
      const pctSize = Math.max(8, Math.round(valSize * 0.5));
      const labelOffset = -Math.round(size * 0.02);
      chart.update({
        chart: { height: size, width: size },
        plotOptions: {
          solidgauge: {
            dataLabels: {
              align: 'center',
              verticalAlign: 'middle',
              crop: false,
              overflow: 'allow',
              x: 0,
              y: labelOffset,
              formatter() {
                return [
                  '<div style="display:inline-flex;align-items:baseline;',
                  'justify-content:center;line-height:1;white-space:nowrap;">',
                  `<span style="font-size:${valSize}px;font-weight:700;color:${lc};">`,
                  this.y,
                  '</span>',
                  `<span style="font-size:${pctSize}px;color:${lm};margin-left:1px;">`,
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
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
