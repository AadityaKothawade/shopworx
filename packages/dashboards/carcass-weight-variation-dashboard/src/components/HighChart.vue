<template>
  <v-card-text>
      <highcharts
        v-if="options"
        ref="carcassChart"
        :options="options"
    ></highcharts>
  </v-card-text>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'HighChart',
  data() {
    return {
      options: {
        chart: {
          type: 'line',
        },
        title: {
          text: '',
        },
        xAxis: {
          categories: [],
        },
        yAxis: [{
          labels: {
            title: {
              text: '',
            },
          },
        }],
        tooltip: {
          shared: true,
          crosshairs: true,
        },
        series: [
          {
            name: 'Min Weight',
            data: [],
          },
          {
            name: 'Max Weight',
            data: [],
          },
          {
            name: 'Avg Weight',
            data: [],
          },
          {
            name: 'Actual Weight',
            data: [],
          },

        ],
      },
      loading: false,
    };
  },
  computed: {
    ...mapState('carcassWeightVariationDashboard', ['minWeightData', 'maxWeightData', 'avgWeightData', 'actualWeightData', 'time', 'carcassPlans']),
  },
  methods: {
    ...mapMutations('carcassWeightVariationDashboard', ['setCell', 'setPart', 'setCarcassPlans', 'settime']),
    ...mapActions('carcassWeightVariationDashboard', ['fetchCarcassPlans', 'fetchMachinePlans', 'fetchPart', 'fetchCells', 'fetchLastCycle']),
  },
  watch: {
    minWeightData: {
      deep: true,
      immediate: true,
      handler() {
        this.options.xAxis.categories = this.time;
        this.options.series[0].data = this.minWeightData;
        this.options.series[1].data = this.maxWeightData;
        this.options.series[2].data = this.avgWeightData;
        this.options.series[3].data = this.actualWeightData;
      },
    },
  },
};
</script>
