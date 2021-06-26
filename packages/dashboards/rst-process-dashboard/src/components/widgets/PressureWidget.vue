<template>
  <v-card-text>
    <highcharts
      v-if="options"
      :options="options"
      ref="pressureChart"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'PressureWidget',
  props: {},
  computed: {
    ...mapState('rstProcessDashboard', ['pressureSeries', 'newPressureData']),
  },
  mounted() {
  },
  watch: {
    pressureSeries: {
      deep: true,
      handler() {
        const { chart } = this.$refs.pressureChart;
        const [pressure] = chart.series;
        pressure.setData([]);
        if (this.pressureSeries && this.pressureSeries.length) {
          this.pressureSeries.forEach((data) => {
            const {
              time,
              value,
            } = data;
            pressure.addPoint([time, value], true, false);
          });
        }
      },
    },
    newPressureData: {
      deep: true,
      handler(val) {
        if (val && val.length) {
          const { chart } = this.$refs.pressureChart;
          const [pressure] = chart.series;
          const {
            time,
            value,
          } = val[0];
          const shift = chart.series[0].data.length > 100;
          pressure.addPoint([time, value], true, shift);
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
          text: 'Pressure [Bar]',
        },
        xAxis: {
          type: 'category',
        },
        yAxis: [{
          labels: {
            format: '{value}',
          },
          title: {
            text: 'Pressure [Bar]',
          },
        }],
        tooltip: {
          shared: true,
          crosshairs: true,
        },
        series: [
          {
            name: 'Pressure',
            color: 'brown',
            data: [],
          },
        ],
      },
    };
  },
};
</script>
