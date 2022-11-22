<template>
  <v-card-text>
    <!-- {{windowHeight}} -->
    <highcharts
      v-if="options"
      :options="options"
      ref="gauge"
      style="height: 110px; width:350px;"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'PieChart',
  props: {},
  computed: {
    ...mapState('processDashboard', ['gauge', 'gaugeParam']),
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    gaugeParam: {
      immediate: true,
      handler(val) {
        this.options.title.text = val;
        this.options.series[0].name = val;
      },
    },
    gauge: {
      handler(val) {
        const { chart } = this.$refs.gauge;
        const [point] = chart.series[0].points;
        point.update(val);
      },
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
              format: '<b>{point.name}</b>: {point.percentage:.1f} %',
              style: {
                fontSize: '10px',
                color: '#fff',
                fontWeight: 600,
                textShadow: false,
                textOutline: false,
              },
            },
          },
        },
        series: [{
          name: 'reasons',
          colorByPoint: true,
          data: [{
            name: 'No material',
            y: 70.67,
          }, {
            name: 'Electricity',
            y: 14.77,
          }, {
            name: 'Change Over',
            y: 4.86,
          }, {
            name: 'Manpower',
            y: 9.7,
          }],
        }],
      },
    };
  },
  methods: {},
};
</script>
