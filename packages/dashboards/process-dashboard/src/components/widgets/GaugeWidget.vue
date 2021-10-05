<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="gauge"
      style="height:300px"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'ModelPredictions',
  props: {},
  computed: {
    ...mapState('processDashboard', ['gauge', 'gaugeParam']),
  },
  mounted() {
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
          type: 'gauge',
          plotBackgroundColor: null,
          plotBackgroundImage: null,
          plotBorderWidth: 0,
          plotShadow: false,
        },
        title: {
          text: '',
        },
        pane: {
          startAngle: -150,
          endAngle: 150,
        },
        // the value axis
        yAxis: {
          min: 0,
          max: 600,
        },
        series: [{
          name: 'Speed',
          dial: {
            backgroundColor: 'orange',
          },
          data: [0],
        }],

      },
    };
  },
};
</script>
