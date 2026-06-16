<template>
  <div ref="container" style="width:100%;height:100%;">
    <highcharts :options="options" ref="bar"></highcharts>
  </div>
</template>
<script>
export default {
  name: 'LineChart',
  data() {
    return {
      chart: null,
      resizeObserver: null,
      options: {
        chart: {
          type: 'column',
          height: null,
          marginBottom: 70,
          backgroundColor: 'transparent',
          plotBorderWidth: 0,
        },
        title: { text: null },
        subtitle: { text: null },
        xAxis: {
          categories: [],
          crosshair: true,
          labels: { style: { color: 'white' } },
        },
        yAxis: {
          gridLineColor: '#6D7885',
          gridLineWidth: 0.5,
          tickInterval: 5,
          title: {
            text: '',
            margin: 2,
            style: { color: '#64FE00' },
          },
          labels: { style: { color: 'white' } },
          plotLines: [{
            value: 0,
            color: '#FF6900',
            width: 2,
            zIndex: 5,
            label: {
              text: '',
              align: 'right',
              y: 30,
              x: -5,
              style: { color: 'white', fontSize: '14px' },
            },
            id: 'plot-line-1',
          }],
        },
        tooltip: {
          backgroundColor: '#283B52',
          headerFormat: '<span style="color:white;">{point.key}<table>',
          pointFormat: '<tr><td style="color:white;padding:0">{series.name} : </td>'
            + '<td style="padding:0;color:white;"><b>{point.y:.1f}</b></td></tr>',
          footerFormat: '</table>',
          shared: true,
          useHTML: true,
        },
        plotOptions: {
          column: { pointPadding: 0.2, borderWidth: 0 },
          series: { marker: { enabled: false } },
        },
        series: [{
          showInLegend: false,
          dataLabels: { enabled: true, rotation: 270, y: -10 },
          type: 'spline',
          name: '',
          color: '#64FE00',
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
    plotLineData: {
      type: Number,
      required: true,
    },
    seriesData: {
      type: Array,
      required: true,
    },
    axisvalue: {
      type: Object,
      required: false,
      default: () => ({}),
    },
    min: {
      type: Number,
      required: false,
      default: 0,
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
    categoriesVal(val) {
      this.updateCategories(this.chart, val);
    },
    plotLineData(val) {
      this.updateplotLineData(this.chart, val);
    },
    axisvalue(val) {
      this.updateAxisValue(this.chart, val);
    },
    seriesData(val) {
      this.updatedseriesData(this.chart, val);
    },
    min(val) {
      this.updateAxis(this.chart, val);
    },
    chartHeight(val) {
      if (this.chart) {
        this.chart.setSize(null, val, false);
      }
    },
    '$vuetify.theme.dark': function () {
      this.applyTheme(this.chart);
    },
  },
  methods: {
    applyTheme(chart) {
      const { dark } = this.$vuetify.theme;
      const labelColor = dark ? '#ffffff' : '#1A2E50';
      const gridColor = dark ? '#6D7885' : '#CBD5E1';
      const bgColor = dark ? '#0F2236' : '#FFFFFF';
      const tooltipBg = dark ? '#283B52' : '#F0F4F8';
      const tooltipText = dark ? 'white' : '#1A2E50';
      const plotLabelColor = dark ? 'white' : '#1A2E50';
      chart.update({
        chart: { backgroundColor: bgColor },
        xAxis: { labels: { style: { color: labelColor } } },
        yAxis: {
          gridLineColor: gridColor,
          labels: { style: { color: labelColor } },
        },
        tooltip: {
          backgroundColor: tooltipBg,
          headerFormat: `<span style="color:${tooltipText};">{point.key}<table>`,
          pointFormat: `<tr><td style="color:${tooltipText};padding:0">{series.name} : </td>`
            + `<td style="padding:0;color:${tooltipText};"><b>{point.y:.1f}</b></td></tr>`,
        },
      }, false);
      // Re-apply plot line with correct label color
      this.updatePlotLine(chart, this.plotLineData, this.axisvalue.plotLineLabel || '', plotLabelColor);
      chart.redraw(false);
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
      if (this.chart && this.chartHeight) {
        this.chart.setSize(null, this.chartHeight, false);
      }
      this.updateCategories(this.chart, this.categoriesVal);
      this.updateAxisValue(this.chart, this.axisvalue);
      this.updateplotLineData(this.chart, this.plotLineData);
      this.updatedseriesData(this.chart, this.seriesData);
    },
    updateCategories(chart, val) {
      chart.xAxis[0].setCategories(val);
    },
    updateplotLineData(chart, val) {
      this.updatePlotLine(chart, val, this.axisvalue.plotLineLabel || '');
    },
    updateAxisValue(chart, val) {
      const axisValue = val || {};
      chart.yAxis[0].setTitle({
        text: axisValue.yAxisLable || '',
      });
      this.updatePlotLine(chart, this.plotLineData, axisValue.plotLineLabel || '');
      chart.series[0].update({
        name: axisValue.seriesName || '',
      });
      this.updateAxis(chart, this.min);
    },
    updatePlotLine(chart, value, label, labelColor) {
      const color = labelColor || (this.$vuetify.theme.dark ? 'white' : '#1A2E50');
      chart.yAxis[0].removePlotLine('plot-line-1');
      chart.yAxis[0].addPlotLine({
        value,
        color: '#FF6900',
        width: 2,
        zIndex: 5,
        label: {
          text: label,
          align: 'right',
          y: 30,
          x: -5,
          style: { color, fontSize: '14px' },
        },
        id: 'plot-line-1',
      });
    },
    updatedseriesData(chart, val) {
      chart.series[0].setData(val);
      this.updateAxis(chart, this.min);
    },
    updateAxis(chart, min) {
      const pLine = this.plotLineData;
      const maxOffset = Number(this.axisvalue.maxOffset);
      const configuredMax = pLine + (Number.isFinite(maxOffset) ? maxOffset : 500);
      const numericSeries = this.seriesData.filter((value) => Number.isFinite(value));
      const seriesMax = numericSeries.length ? Math.max(...numericSeries) : 0;
      const max = Math.max(configuredMax, seriesMax, pLine);
      const axisMin = Math.min(min, pLine, ...numericSeries);
      chart.yAxis[0].setExtremes(Math.max(0, axisMin), max);
    },
  },
};
</script>
