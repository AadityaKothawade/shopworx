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
    ...mapState('processDashboard', ['line2Series', 'line2Data', 'line2Param']),
  },
  mounted() {
  },
  watch: {
    line2Param: {
      immediate: true,
      handler(val) {
        this.options.title.text = val;
        this.options.series[0].name = val;
      },
    },
    line2Series: {
      deep: true,
      handler() {
        const { chart } = this.$refs.pressureChart;
        const [pressure] = chart.series;
        pressure.setData([]);
        if (this.line2Series && this.line2Series.length) {
          this.line2Series.forEach((data) => {
            const {
              time,
              value,
            } = data;
            pressure.addPoint([time, value], true, false);
          });
        }
      },
    },
    line2Data: {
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
          text: '',
        },
        xAxis: {
          type: 'category',
        },
        yAxis: [{
          labels: {
            format: '{value}',
          },
          title: {
            text: '',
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
