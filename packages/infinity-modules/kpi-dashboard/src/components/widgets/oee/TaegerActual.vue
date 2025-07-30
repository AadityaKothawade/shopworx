<!-- eslint-disable  -->
<template>
  <highcharts
    class="mt-4"
    :options="options"
    ref="aChart"
  ></highcharts>
</template>
<!-- eslint-disable  -->
<script>
import { mapState } from 'vuex';

export default {
  name: 'TaegerActual',
  props: {
    thisMachines: {
      type: Array,
      required: true,
    },
  },
  mounted() {
    this.chart = this.$refs.aChart.chart;
    this.createSeries();
  },
  data() {
    return {
      chart: null,
      options: {
        chart: {
          type: 'column',
        },
        title: {
          text: 'Actual vs Target',
          style: {
            color: '',
          },
        },
        plotOptions: {
          series: {
            grouping: true,
            borderWidth: 0,
          },
        },
        legend: {
          enabled: false,
        },
        tooltip: {
          shared: true,
        },
        xAxis: {
          type: 'category',
          labels: {
            style: {
              color: '',
            },
          },
        },
        yAxis: [
          {
            title: {
              text: null,
            },
            labels: {
              style: {
                color: '',
              },
            },
          },
        ],
        series: [{}],
      },
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('kpiDashboard', ['thisDate', 'thisShift']),
  },
  methods: {
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    createSeries() {
      const categories = this.thisMachines.map((m) => m.machinename);
      const targetData = this.thisMachines.map(m => m.target);
      const producedData = this.thisMachines.map(m => m.produced);

      this.options.xAxis.categories = categories;

      this.options.series = [
        {
          name: 'Target',
          data: targetData,
          color: '#272757', // blue
          pointPlacement: -0.2,
        },
        {
          name: 'Produced',
          data: producedData,
          color: '#6c757d', // gray
          pointPlacement: 0.2,
        },
      ];
    },
  },
  watch: {
    thisMachines: {
      deep: true,
      handler() {
        this.createSeries();
      },
    },
    isDark: {
      immediate: true,
      handler(val) {
        const color = val ? '#FFFFFF' : '#333333';
        const labelColor = val ? '#FFFFFF' : '#666666';
        const seriesColor = val ? '#21C77C' : '#354493';

        this.options.title.style.color = color;
        this.options.yAxis[0].labels.style.color = labelColor;
        this.options.xAxis.labels.style.color = labelColor;
        if (this.options.series[0]) {
          this.options.series[0].color = seriesColor;
        }
      },
    },
  },
};
</script>
