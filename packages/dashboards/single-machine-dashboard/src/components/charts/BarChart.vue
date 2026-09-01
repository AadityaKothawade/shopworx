<template>
  <div ref="container" style="width:100%;height:100%;">
    <highcharts :options="options" ref="bar" :key="uuid"></highcharts>
  </div>
</template>

<script>
export default {
  name: 'BarChart',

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
        xAxis: {
          categories: [],
          crosshair: true,
          labels: {
            style: {
              color: 'white',
            },
          },
        },
        yAxis: {
          min: 0,
          gridLineWidth: 0,
          title: {
            text: '',
            style: { color: '#64FE00' },
          },
          labels: {
            style: { color: 'white' },
          },
        },
        tooltip: {
          backgroundColor: '#283B52',
          headerFormat: '<span style="font-size:10px; color:white;">{point.key}</span><table>',
          pointFormat: '<tr><td style="color:white;padding:0">{series.name} : </td>'
            + '<td style="padding:0;color:white;"><b>{point.y:.1f}</b></td></tr>',
          footerFormat: '</table>',
          shared: true,
          useHTML: true,
        },
        plotOptions: {
          column: {
            pointPadding: 0,
            pointWidth: 15,
            borderWidth: 0,
          },
        },
        series: [
          {
            showInLegend: false,
            dataLabels: {
              enabled: true,
              allowOverlap: false,
              rotation: 270,
              y: -15,
            },
            type: 'column',
            name: '',
            color: '#64FE00',
            data: [],
          },
          {
            showInLegend: false,
            dataLabels: {
              enabled: true,
              allowOverlap: false,
              rotation: 270,
              y: -15,
            },
            type: 'column',
            name: '',
            color: '#FF6900',
            data: [],
          },
        ],
      },
    };
  },

  mounted() {
    this.chart = this.$refs.bar.chart;
    this.setupResizeObserver();
    this.createChart();

    this.$nextTick(() => {
      this.applyTheme(this.chart);
    });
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
    firstSeriesData(val) {
      this.updateSeriesone(this.chart, val);
    },
    secondSeriesData(val) {
      this.updateSeriesTwo(this.chart, val);
    },
    tooltip(val) {
      this.updatedTooptip(this.chart, val);
    },
    chartHeight(val) {
      if (this.chart) {
        this.chart.setSize(null, val, false);
      }
      this.createUUID();
      this.$nextTick(() => {
        this.chart = this.$refs.bar.chart;
        this.createChart();
        this.applyTheme(this.chart);
      });
    },
    '$vuetify.theme.dark': {
      handler: 'handleThemeChange',
    },
  },

  methods: {
    createUUID() {
      this.uuid = `${Date.now()}-${Math.random()}`;
    },
    handleThemeChange() {
      this.applyTheme(this.chart);
    },

    applyTheme(chart) {
      if (!chart) return;

      const { dark } = this.$vuetify.theme;
      const labelColor = dark ? '#ffffff' : '#1A2E50';
      const bgColor = dark ? '#0F2236' : '#FFFFFF';
      const tooltipBg = dark ? '#283B52' : '#F0F4F8';
      const tooltipText = dark ? 'white' : '#1A2E50';

      chart.update({
        chart: {
          backgroundColor: bgColor,
        },
        xAxis: {
          labels: {
            style: {
              color: labelColor,
            },
          },
        },
        yAxis: {
          gridLineWidth: 0,
          labels: {
            style: {
              color: labelColor,
            },
          },
        },
        tooltip: {
          backgroundColor: tooltipBg,
          headerFormat: `<span style="font-size:10px;color:${tooltipText};">{point.key}</span><table>`,
          pointFormat: `<tr><td style="color:${tooltipText};padding:0">{series.name} : </td>`
            + `<td style="padding:0;color:${tooltipText};"><b>{point.y:.1f}</b></td></tr>`,
          footerFormat: '</table>',
          shared: true,
          useHTML: true,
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
      if (!this.chart) return;

      if (this.chartHeight) {
        this.chart.setSize(null, this.chartHeight, false);
      }

      this.updateCategories(this.chart, this.categoriesVal);
      this.updateSeriesone(this.chart, this.firstSeriesData);
      this.updateSeriesTwo(this.chart, this.secondSeriesData);
      this.updatedTooptip(this.chart, this.tooltip);
    },

    updateCategories(chart, val = []) {
      if (!chart || !chart.xAxis || !chart.xAxis[0]) return;

      chart.xAxis[0].setCategories(val || []);
    },

    updateSeriesone(chart, val = []) {
      if (!chart || !chart.series || !chart.series[0]) return;

      chart.series[0].setData(val || []);
    },

    updateSeriesTwo(chart, val = []) {
      if (!chart || !chart.series || !chart.series[1]) return;

      chart.series[1].setData(val || []);
    },

    updatedTooptip(chart, val = {}) {
      if (
        !chart
        || !chart.yAxis
        || !chart.yAxis[0]
        || !chart.series
        || !chart.series[0]
        || !chart.series[1]
      ) {
        return;
      }

      const {
        yAxis = '',
        firsttooltip = '',
        secondtooltip = '',
        firstyAxisLable = '',
        secondyAxisLable = '',
      } = val || {};

      const yAxisTitle = yAxis || firstyAxisLable || secondyAxisLable || '';

      chart.yAxis[0].update({
        title: {
          text: yAxisTitle,
        },
      }, false);

      chart.series[0].update({
        name: `<span style="font-size:15px;color:#64FE00;">${firsttooltip}</span>`,
      }, false);

      chart.series[1].update({
        name: `<span style="font-size:15px;color:#FF6900;">${secondtooltip}</span>`,
      }, false);

      chart.redraw();
    },
  },
};
</script>
