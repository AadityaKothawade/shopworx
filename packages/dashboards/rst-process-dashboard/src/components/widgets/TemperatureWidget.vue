<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="temperatureChart"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'TemperatureWidget',
  props: {},
  computed: {
    ...mapState('rstProcessDashboard', ['temperatureSeries']),
  },
  mounted() {
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    temperatureSeries: {
      deep: true,
      handler() {
        const { chart } = this.$refs.temperatureChart;
        const [temprature] = chart.series;
        if (this.temperatureSeries && this.temperatureSeries.length) {
          this.temperatureSeries.forEach((data) => {
            const {
              time,
              value,
            } = data;
            temprature.addPoint([time, value], true, false);
          });
        }
        // const {
        //   x,
        //   p,
        // } = val;
        // const shift = chart.series[0].data.length > 20;
        // temprature.addPoint([x, p], true, shift);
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
          text: 'Temperature [°C]',
        },
        xAxis: {
          type: 'category',
        },
        yAxis: [{
          labels: {
            format: '{value}',
          },
          title: {
            text: 'Temperature [°C]',
          },
        }],
        tooltip: {
          shared: true,
          crosshairs: true,
        },
        series: [
          {
            name: 'Temprature',
            color: 'green',
            data: [],
          },
        ],
      },
    };
  },
};
</script>
