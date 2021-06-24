<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="predictionChart"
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
    ...mapState('rstProcessDashboard', ['rotation']),
  },
  mounted() {
    // const { chart } = this.$refs.predictionChart;
    // const [con, ph] = chart.series;
    // const min = 1;
    // const max = 10;
    // for (let i = 0; i < 15; i += 1) {
    //   const x = new Date().getTime() - ((i + 1) * 5000);
    //   const c = this.getRandomNumber({ min, max });
    //   const p = this.getRandomNumber({ min, max });
    //   con.addPoint([x, c], true, false);
    //   ph.addPoint([x, p], true, false);
    // }
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    chartType(val) {
      this.options.chart.type = val;
    },
    rotation: {
      deep: true,
      handler(val) {
        const { chart } = this.$refs.predictionChart;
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
          // background: [{
          //   backgroundColor: {
          //     linearGradient: {
          //       x1: 0,
          //       y1: 0,
          //       x2: 0,
          //       y2: 1,
          //     },
          //     stops: [
          //       [0, '#FFF'],
          //       [1, '#333'],
          //     ],
          //   },
          //   borderWidth: 0,
          //   outerRadius: '109%',
          // }, {
          //   backgroundColor: {
          //     linearGradient: {
          //       x1: 0,
          //       y1: 0,
          //       x2: 0,
          //       y2: 1,
          //     },
          //     stops: [
          //       [0, '#333'],
          //       [1, '#FFF'],
          //     ],
          //   },
          //   borderWidth: 1,
          //   outerRadius: '107%',
          // }, {
          //   // default background
          // }, {
          //   backgroundColor: '#DDD',
          //   borderWidth: 0,
          //   outerRadius: '105%',
          //   innerRadius: '103%',
          // }],
        },

        // the value axis
        yAxis: {
          min: 0,
          max: 600,

          // minorTickInterval: 'auto',
          // minorTickWidth: 1,
          // minorTickLength: 10,
          // minorTickPosition: 'inside',
          // minorTickColor: '#666',

          // tickPixelInterval: 30,
          // tickWidth: 2,
          // tickPosition: 'inside',
          // tickLength: 10,
          // tickColor: '#666',
          // labels: {
          //   step: 2,
          //   rotation: 'auto',
          // },
          // title: {
          //   text: '',
          // },
          // plotBands: [{
          //   from: 0,
          //   to: 120,
          //   color: '#55BF3B', // green
          // }, {
          //   from: 120,
          //   to: 160,
          //   color: '#DDDF0D', // yellow
          // }, {
          //   from: 160,
          //   to: 200,
          //   color: '#DF5353', // red
          // }],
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
