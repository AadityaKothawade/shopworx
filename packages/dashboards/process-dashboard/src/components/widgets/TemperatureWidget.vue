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
    ...mapState('processDashboard', ['line1Series', 'line1Data']),
  },
  mounted() {
  },
  beforeDestroy() {
  },
  watch: {
    line1Series: {
      deep: true,
      handler() {
        const { chart } = this.$refs.temperatureChart;
        const [temprature] = chart.series;
        temprature.setData([]);
        if (this.line1Series && this.line1Series.length) {
          this.line1Series.forEach((data) => {
            const {
              time,
              value,
            } = data;
            temprature.addPoint([time, value], true, false);
          });
        }
      },
    },
    line1Data: {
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
