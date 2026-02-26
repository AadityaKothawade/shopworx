<template>
  <highcharts :options="data" theme="dark"></highcharts>
</template>

<script>
export default {
  name: 'Charts',
  data() {
    return {
      data: {
        chart: {
          type: 'column',
          height: '18%',
        },
        title: {
          text: '',
        },
        subtitle: {
          text: '',
        },
        xAxis: {
          labels: {
            // rotation: 90
          },
        },
        yAxis: {
          title: {
            style: {
              color: '#fff',
            },
            text: '',
          },
          gridLineColor: 'rgba(255,255,255,.1)',
        },
        series: [
          {
            data: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512],
          },
        ],
        legend: {
          enabled: false,
        },
      },
    };
  },
  props: {
    chartsData: {
      type: Object,
      required: false,
    },
  },
  watch: {
    chartsData: {
      handler(newVal) {
        this.data.xAxis = newVal.xData;
        this.data.yAxis = {
          ...this.data.yAxis,
          ...newVal.yAxis,
        };
        this.data.series = newVal.series;
        this.data.chart = {
          ...this.data.chart,
          ...newVal.chart,
        };
        this.data.title = {
          ...this.data.title,
          ...newVal.title,
        };
        this.data.plotOptions = {
          ...this.data.plotOptions,
          ...newVal.plotOptions,
        };
      },
      deep: true,
      immediate: true,
    },
  },
};
</script>
