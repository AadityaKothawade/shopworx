<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="speedChart"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'speedWidget',
  props: {},
  computed: {
    ...mapState('rstProcessDashboard', ['speedSeries']),
  },
  mounted() {
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    speedSeries: {
      deep: true,
      handler() {
        const { chart } = this.$refs.speedChart;
        const [speed] = chart.series;
        if (this.speedSeries && this.speedSeries.length) {
          this.speedSeries.forEach((data) => {
            const {
              time,
              value,
            } = data;
            speed.addPoint([time, value], true, false);
          });
        }
        // const {
        //   x,
        //   p,
        // } = val;
        // const shift = chart.series[0].data.length > 20;
        // speed.addPoint([x, p], true, shift);
      },
    },
  },
  data() {
    return {
      interval: null,
      options: {
        chart: {
          height: 250,
          type: 'spline',
          zoomType: 'xy',
        },
        title: {
          text: 'Speed [U/Min]',
        },
        xAxis: {
          type: 'category',
        },
        yAxis: [{
          labels: {
            format: '{value}',
          },
          title: {
            text: 'Speed [U/Min]',
          },
        }],
        tooltip: {
          shared: true,
          crosshairs: true,
        },
        series: [
          {
            name: 'speed',
            color: 'blue',
            data: [],
          },
        ],
      },
    };
  },
};
</script>
