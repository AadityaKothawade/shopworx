<!-- eslint-disable  -->
<!-- <template>
  <highcharts
    class="mt-4"
    :options="options"
    ref="aChart"
  ></highcharts>
</template> -->

<template>
  <div ref="chartContainer" style="width: 100%; height: 100%;">
    <highcharts
      class="mt-4"
      :options="options"
      ref="aChart"
      style="width: 100%; height: 100%;"
    ></highcharts>
  </div>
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
     this.initResizeObserver(); // 👈 call initResizeObserver
  },
   beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect(); // 👈 cleanup
  },
  data() {
    return {
      resizeObserver: null, // 👈 add resizeObserver
      chart: null,
      options: {
        chart: {
          type: 'column',
            style: {
          fontFamily: 'Poppins, sans-serif',
         },
        },
        title: {
          text: 'Cumulative Production Count',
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
        // legend: {
        //   enabled: false,
        // },
             legend: {
          enabled: true,
          align: 'center',
          verticalAlign: 'bottom',
          layout: 'horizontal',
          itemStyle: {
            color: '#333', // You can change this based on dark/light theme
            fontWeight: 'bold',
          },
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

      // this.options.series = [
      //   {
      //     name: 'Target',
      //       type: 'line',
      //     data: targetData,
      //     color: '#1CA4D7', // blue
      //     // pointPlacement: -0.2,
      //       marker: {
      //   enabled: true,
      //   radius: 3,
      // },
      //  zIndex: 5,
      //   },
        
      //   {
      //     name: 'Produced',
      //       type: 'column',
      //     data: producedData,
      //     color: '#5F4E94', // gray
      //     // pointPlacement: 0.2,
      //   },
      // ];
       this.options.series = [
    {
      name: 'Target',
      type: 'line',
      data: targetData,
      color: '#1CA4D7', // blue
      marker: {
        enabled: true,
        radius: 3,
      },
      zIndex: 5,
      dataLabels: {
        enabled: true,
        color: '#000',
         zIndex: 5,
        style: {
          fontWeight: 'bold',
        },
        formatter() {
          return this.y; // or this.point.y
        },
      },
    },
    {
      name: 'Produced',
      type: 'column',
      data: producedData,
      color: '#5F4E94',
      dataLabels: {
        enabled: true,
        color: '#000',
        style: {
          fontWeight: 'bold',
        },
        formatter() {
          return this.y;
        },
      },
    },
  ];
     this.$nextTick(() => this.reflowChart()); 
    },
    initResizeObserver() {
      this.resizeObserver = new ResizeObserver(() => {
        this.reflowChart();
      });
      if (this.$refs.chartContainer) {
        this.resizeObserver.observe(this.$refs.chartContainer);
      }
    },
    reflowChart() {
      this.$nextTick(() => {
        const chartInstance = this.$refs.aChart?.chart;
        if (chartInstance && chartInstance.reflow) {
          chartInstance.reflow();
        }
      });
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
