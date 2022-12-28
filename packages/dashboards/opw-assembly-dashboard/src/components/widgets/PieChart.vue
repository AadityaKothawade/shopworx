<template>
  <div style="padding: 0; height: 100%;">
    <highcharts
      v-if="options"
      :options="options"
      :key="highchartkey"
      ref="pie"
      :style="`height: calc(${scale} * 8.7rem); width: calc(${scale} * 18rem);`"
    ></highcharts>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'PieChart',
  props: {
    scale: {
      type: Number,
      default: 2,
    },
  },
  data() {
    return {
      highchartkey: 'assdf',
      options: {
        chart: {
          plotBackgroundColor: null,
          plotBorderWidth: null,
          plotShadow: false,
          type: 'pie',
        },
        // legend: {
        //   align: 'right',
        //   layout: 'vertical',
        //   verticalAlign: 'top',
        //   x: 40,
        //   y: 0,
        //   itemStyle: {
        //     fontSize: '8px',
        //     color: '#fff',
        //     textOverflow: 'none',
        //   },
        // },
        title: {
          text: '',
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>',
        },
        accessibility: {
          point: {
            valueSuffix: '%',
          },
        },
        plotOptions: {
          pie: {
            cursor: 'pointer',
            dataLabels: {
              enabled: true,
              distance: 5,
              format: '<b>{point.name}</b>: {point.percentage:.1f} %',
              style: {
                fontSize: '8px',
                color: '#fff',
                textShadow: false,
                textOutline: false,
              },
            },
            showInLegend: false,
          },
        },
        series: [],
      },
    };
  },
  computed: {
    ...mapState('assemblyDashboard', ['dtSummary']),
    ...mapState('helper', ['isFullscreen']),
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    dtSummary(val) {
      if (val.length) {
        this.chart = this.$refs.pie.chart;
        this.chart.addSeries({
          data: val,
        });
        this.chart.redraw();
      }
    },
    isFullscreen() {
      if (this.isFullscreen) {
        this.highchartkey = 'keysss';
      } else {
        this.highchartkey = 'kkkk';
      }
      this.chart = this.$refs.pie.chart;
      this.chart.redraw();
    },
    scale() {
      this.chart = this.$refs.pie.chart;
      this.chart.redraw();
    },
  },
  mounted() {
    this.chart = this.$refs.pie.chart;
    this.chart.redraw();
  },
  methods: {},
};
</script>
