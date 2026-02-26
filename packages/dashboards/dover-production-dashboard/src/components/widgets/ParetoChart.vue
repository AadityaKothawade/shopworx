<template>
  <div style="padding: 0; height: 100%;">
    <highcharts
      v-if="chartoption"
      :options="chartoption"
      :key="uuid"
      ref="pareto"
      :style="`height: calc(${scale} * 8.7rem); width: calc(${scale} * 18rem);`"
    ></highcharts>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'ParetoChart',
  props: {
    scale: {
      type: Number,
      default: 2,
    },
    chartData: {
      required: true,
    },
  },
  data() {
    return {
      chartoption: null,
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
      this.setOption(val);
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
    setOption(val) {
      const categories = [];
      const data = [];
      val.forEach((obj) => {
        categories.push(obj.name);
        data.push(obj.value);
      });
      this.chartoption = {
        chart: {
          renderTo: 'container',
          type: 'column',
        },
        title: {
          text: '',
        },
        tooltip: {
          shared: true,
        },
        xAxis: {
          categories,
          crosshair: true,
          labels: {
            style: {
              fontSize: '8px',
              color: '#fff',
            },
          },
        },
        yAxis: [{
          title: {
            text: '',
          },
          labels: {
            style: {
              color: '#fff',
            },
          },
        }, {
          title: {
            text: '',
          },
          minPadding: 0,
          maxPadding: 0,
          max: 100,
          min: 0,
          opposite: true,
          labels: {
            format: '{value}%',
            style: {
              color: '#fff',
            },
          },
        }],
        series: [{
          type: 'pareto',
          name: '',
          yAxis: 1,
          zIndex: 10,
          baseSeries: 1,
          showInLegend: false,
          tooltip: {
            valueDecimals: 2,
            valueSuffix: '%',
          },
        }, {
          name: '',
          type: 'column',
          zIndex: 2,
          showInLegend: false,
          data,
        }],
      };
      this.createUUID();
    },
    createUUID() {
      /* eslint-disable */
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
      });
      this.uuid =  uuid;
    },
  },
};
</script>
