<template>
  <div ref="container" style="width:100%;height:100%;">
    <highcharts
      :options="options"
      ref="bar"
      :key="uuid"
    ></highcharts>
  </div>
</template>

<script>
export default {
  name: 'ParetoChart',
  data() {
    return {
      uuid: 'uuid',
      chart: null,
      resizeObserver: null,
      options: {
        chart: {
          type: 'column',
          height: null,
          backgroundColor: 'transparent',
          plotBorderWidth: 0,
          style: { fontFamily: 'inherit' },
        },
        title: { text: null },
        subtitle: { text: null },
        xAxis: [{
          crosshair: true,
          labels: { style: { color: 'white', textOverflow: 'none' } },
          categories: [],
        }],
        yAxis: [{
          title: { text: null },
          min: 0,
          max: 100,
          opposite: true,
          gridLineWidth: 0,
        }, {
          title: { margin: 2, text: '', style: { color: '#64FE00', fontSize: '12px' } },
          min: 0,
          gridLineWidth: 0,
        }],
        tooltip: {
          backgroundColor: '#283B52',
          style: { color: '#1A2E50' },
          headerFormat: '<span style="font-size:10px;">{point.key}</span><table>',
          pointFormat: '<tr><td style="padding:0">{series.name} : </td>'
            + '<td style="padding:0"><b>{point.y:.0f}</b></td></tr>',
          footerFormat: '</table>',
          shared: true,
          useHTML: true,
        },
        plotOptions: {
          column: {
            pointPadding: 0,
            pointWidth: 15,
            borderWidth: 0,
            dataLabels: {
              enabled: true,
              allowOverlap: false,
              formatter() {
                return Number.isFinite(this.y) ? this.y.toFixed(0) : this.y;
              },
            },
          },
          spline: {
            dataLabels: {
              enabled: true,
              allowOverlap: false,
              formatter() {
                return Number.isFinite(this.y) ? this.y.toFixed(0) : this.y;
              },
            },
          },
        },
        series: [{
          yAxis: 1,
          showInLegend: false,
          type: 'column',
          name: '',
          color: '#64FE00',
          data: [],
        }, {
          showInLegend: false,
          type: 'spline',
          name: '',
          color: '#7C51DC',
          data: [],
        }],
      },
    };
  },
  props: {
    categoriesVal: {
      type: Array,
      required: true,
    },
    firstSeriesData: {
      type: Array,
      required: true,
    },
    secondSeriesData: {
      type: Array,
      required: true,
    },
    tooltip: {
      type: Object,
      required: true,
    },
    chartHeight: {
      type: Number,
      required: false,
      default: 100,
    },
  },
  mounted() {
    this.chart = this.$refs.bar.chart;
    this.setupResizeObserver();
    this.createChart();
    this.$nextTick(() => this.applyTheme(this.chart));
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },
  watch: {
    categoriesVal(val) { this.updateCategories(this.chart, val); },
    firstSeriesData(val) { this.updateSeriesone(this.chart, val); },
    secondSeriesData(val) { this.updateSeriesTwo(this.chart, val); },
    tooltip(val) { this.updatedTooptip(this.chart, val); },
    chartHeight(val) {
      if (this.chart) this.chart.setSize(null, val, false);
      this.createUUID();
      this.$nextTick(() => {
        this.chart = this.$refs.bar.chart;
        this.createChart();
        this.applyTheme(this.chart);
      });
    },
    '$vuetify.theme.dark': function onThemeChange() {
      this.applyTheme(this.chart);
    },
  },
  methods: {
    createUUID() {
      this.uuid = `${Date.now()}-${Math.random()}`;
    },
    applyTheme(chart) {
      const { dark } = this.$vuetify.theme;
      const labelColor = dark ? '#ffffff' : '#1A2E50';
      const bgColor = dark ? '#0F2236' : '#FFFFFF';
      const tooltipBg = dark ? '#283B52' : '#F0F4F8';
      const tooltipText = dark ? 'white' : '#1A2E50';
      chart.update({
        chart: { backgroundColor: bgColor },
        xAxis: [{ labels: { style: { color: labelColor } } }],
        yAxis: [
          {
            gridLineWidth: 0,
            labels: { style: { color: labelColor } },
            title: { style: { color: labelColor } },
          },
          {
            gridLineWidth: 0,
            labels: { style: { color: labelColor } },
            title: { style: { color: labelColor } },
          },
        ],
        tooltip: {
          backgroundColor: tooltipBg,
          style: { color: tooltipText },
          headerFormat: '<span style="font-size:10px;">{point.key}</span><table>',
          pointFormat: '<tr><td style="padding:0">{series.name} : </td>'
            + '<td style="padding:0"><b>{point.y:.0f}</b></td></tr>',
        },
        plotOptions: {
          column: {
            dataLabels: {
              style: {
                color: labelColor,
              },
            },
          },
          spline: {
            dataLabels: {
              style: {
                color: labelColor,
              },
            },
          },
        },
      }, true, false);
    },
    setupResizeObserver() {
      const { container } = this.$refs;
      if (!container) return;
      this.resizeObserver = new ResizeObserver(() => {
        if (this.chart) {
          this.chart.reflow();
        }
      });
      this.resizeObserver.observe(container);
    },
    createChart() {
      if (this.chart) {
        if (this.chartHeight) this.chart.setSize(null, this.chartHeight, false);
        this.chart.reflow();
      }
      this.updateCategories(this.chart, this.categoriesVal);
      this.updateSeriesone(this.chart, this.firstSeriesData);
      this.updateSeriesTwo(this.chart, this.secondSeriesData);
      this.updatedTooptip(this.chart, this.tooltip);
    },
    updateCategories(chart, val) {
      if (!chart || !chart.xAxis || !chart.xAxis[0]) return;
      const [axis] = chart.xAxis;
      axis.setCategories(val || []);
    },
    updateSeriesone(chart, val) {
      if (!chart || !chart.series || !chart.series[0]) return;
      const [series] = chart.series;
      series.setData(val || []);
    },
    updateSeriesTwo(chart, val) {
      if (!chart || !chart.series || !chart.series[1]) return;
      const [, series] = chart.series;
      series.setData(val || []);
    },
    updatedTooptip(chart, val) {
      const firstyAxisLable = val ? val.firstyAxisLable : '';
      const secondyAxisLable = val ? val.secondyAxisLable : '';
      const firsttooltip = val ? val.firsttooltip : '';
      const secondtooltip = val ? val.secondtooltip : '';
      const [, secondaryAxis] = chart.yAxis;
      const [primarySeries, secondarySeries] = chart.series;
      secondaryAxis.update({
        title: {
          text: secondyAxisLable,
        },
      }, false);
      chart.yAxis[0].update({
        title: {
          text: firstyAxisLable,
        },
      }, false);
      primarySeries.update({
        name: firsttooltip,
      }, false);
      secondarySeries.update({
        name: secondtooltip,
      }, false);
      chart.redraw();
    },
  },
};
</script>
