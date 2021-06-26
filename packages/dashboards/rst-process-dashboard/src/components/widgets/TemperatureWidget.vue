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
    ...mapState('rstProcessDashboard', ['temperatureSeries', 'newTemperatureData']),
  },
  mounted() {
  },
  beforeDestroy() {
  },
  watch: {
    temperatureSeries: {
      deep: true,
      handler() {
        const { chart } = this.$refs.temperatureChart;
        const [temprature] = chart.series;
        temprature.setData([]);
        if (this.temperatureSeries && this.temperatureSeries.length) {
          this.temperatureSeries.forEach((data) => {
            const {
              time,
              value,
            } = data;
            temprature.addPoint([time, value], true, false);
          });
        }
      },
    },
    newTemperatureData: {
      deep: true,
      handler(val) {
        if (val && val.length) {
          const { chart } = this.$refs.temperatureChart;
          const [temprature] = chart.series;
          const {
            time,
            value,
          } = val[0];
          const shift = chart.series[0].data.length > 100;
          temprature.addPoint([time, value], true, shift);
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
