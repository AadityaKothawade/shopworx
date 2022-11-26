<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="pie"
      style="height: 110px; width:300px;"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'PieChart',
  props: {},
  computed: {
    ...mapState('assemblyDashboard', ['dtSummary']),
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
  },
  data() {
    return {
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
  methods: {},
};
</script>
