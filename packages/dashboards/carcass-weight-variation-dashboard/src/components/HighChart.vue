<template>
    <div>
        <h1>Weight Variation Dashboard</h1>
    <highcharts
     ref="chart"
     :options="chartOptions"
    ></highcharts>
    </div>
</template>

<script>
export default {
  name: 'HighChart',
  data() {
    return {
      chartOptions: {
        series: [
          {
            name: 'Min Weight',
            data: [1, 2, 3, 4, 5],
          },
          {
            name: 'Max Weight',
            data: [6, 7, 8, 9, 10],
          }],
      },
      loading: false,
    };
  },
};
</script>
