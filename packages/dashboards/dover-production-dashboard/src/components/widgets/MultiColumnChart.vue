<template>
  <div style="padding: 0; height: 100%;">
    <highcharts v-if="chartoption" :options="chartoption" :key="uuid" ref="multiColumn"
      :style="`height: calc(${scale} * 9.5rem); width: calc(${scale} * 22rem);`"></highcharts>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'MultiColumnChart',
  props: {
    scale: {
      type: Number,
      default: 2,
    },
    chartData: {
      type: Object,
    },
  },
  data() {
    return {
      chartoption: {
        chart: {
          type: 'column',
        },
        title: {
          text: '',
        },
        xAxis: {
          categories: [],
          crosshair: true,
          labels: {
            style: {
              fontSize: '8px',
              color: '#fff',
            },
          },
        },
        legend: {
          itemStyle: {
            color: 'white',
            fontWeight: 'bold',
            fontSize: '8px',
          },
        },
        yAxis: {
          min: 0,
          title: {
            text: 'Quantity',
          },
          labels: {
            style: {
              color: '#fff',
            },
          },
        },
        plotOptions: {
          series: {
            dataLabels: {
              enabled: true,
              allowOverlap: true,
            },
          },
          column: {
            pointPadding: 0.2,
            borderWidth: 0,
            dataLabels: {
              enabled: true,
              crop: false,
              overflow: 'none',
              rotation: 270,
              y: -20,
              style: {
                textShadow: false,
                textOutline: false,
                color: '#ffff',
              },
            },
          },
        },
        series: [],
      },
      uuid: 's',
    };
  },
  computed: {
    ...mapState('helper', ['isFullscreen']),
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  watch: {
    chartData(val) {
      debugger;
      this.setChartData(val);
    },
    isFullscreen() {
      if (this.isFullscreen) {
        this.createUUID();
      } else {
        this.createUUID();
      }
    },
    scale() {
      this.createUUID();
    },
  },
  methods: {
    setChartData(chartData) {
      console.log('CHART OPTIONS', this.chartoption);
      this.chartoption.xAxis.categories = chartData.categories;
      this.chartoption.series = chartData.series;
      // this.chartoption.xAxis.setCategories(chartData.categories);
      // this.chartoption.addSeries(chartData.series, true);
      this.createUUID();
    },
    createUUID() {
      /* eslint-disable */
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (dt + Math.random() * 16) % 16 | 0;
        dt = Math.floor(dt / 16);
        return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
      this.uuid = uuid;
    },
  },
};
</script>
