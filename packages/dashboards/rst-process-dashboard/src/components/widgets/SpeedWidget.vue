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
    ...mapState('rstProcessDashboard', ['speedSeries', 'newSpeedData']),
  },
  mounted() {
  },
  beforeDestroy() {
  },
  watch: {
    speedSeries: {
      deep: true,
      handler() {
        const { chart } = this.$refs.speedChart;
        const [speed] = chart.series;
        speed.setData([]);
        if (this.speedSeries && this.speedSeries.length) {
          this.speedSeries.forEach((data) => {
            const {
              time,
              value,
            } = data;
            speed.addPoint([time, value], true, false);
          });
        }
      },
    },
    newSpeedData: {
      deep: true,
      handler(val) {
        if (val && val.length) {
          const { chart } = this.$refs.speedChart;
          const [speed] = chart.series;
          const {
            time,
            value,
          } = val[0];
          const shift = chart.series[0].data.length > 100;
          speed.addPoint([time, value], true, shift);
        }
      },
    },
  },
  data() {
    return {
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
