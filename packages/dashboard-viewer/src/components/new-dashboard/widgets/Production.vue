<template>
  <div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.title }}
    </h1>
    <highcharts
      :options="options"
      :style="`height: 100%; margin-top: -10px; padding-bottom: calc(${scale} * 1rem);`"
      ref="chart"
      :key="uuid"
    ></highcharts>
  </div>
</template>

<script>
import { mapState } from 'vuex';
/* eslint-disable */
export default {
  name: 'production-widget',
  props: ['data', 'scale', 'render'],
  data() {
    return {
      uuid: null,
      checkData: {},
      options: {
        chart: {
          type: 'column',
        },
        title: {
          text: 'SWX - 1',
          style: {
            color: '#fff',
          },
        },
        xAxis: {
          categories: [
            '01/04/2021',
            '02/04/2021',
            '03/04/2021',
            '04/04/2021',
          ],
          title: {
            text: '',
          },
          labels: {
            style: {
              color: '',
            },
          },
        },
        yAxis: {
          allowDecimals: false,
          title: {
            text: '',
            style: {
              color: '',
            },
          },
          labels: {
            style: {
              color: '',
            },
          },
        },
        legend: {
          itemStyle: {
            color: '',
          },
        },
        series: [
          {
            name: 'Target',
            data: [200, 200, 200, 200],
          },
          {
            name: 'Produced',
            data: [210, 230, 200, 190],
          },
          {
            name: 'Accepted',
            data: [180, 150, 100, 140],
          },
          {
            name: 'Rejected',
            data: [20, 50, 100, 60],
          }
        ],
      },
    };
  },
  watch: {
    render() {
      if (this.render && this.checkData !== JSON.stringify(this.data)) {
        this.createUUID();
      }
    },
    isMobile() {
      this.createUUID();
    },
  },
  computed: {
    ...mapState('helper', ['isDark']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },
  mounted() {
    this.$set(this.options.chart, 'type', this.data.config.chartType.value);
    this.checkData = JSON.stringify({...this.data});
    this.options = this.setOptions(this.options);
  },
  methods: {
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
      });
      this.uuid =  uuid;
      this.checkData = JSON.stringify({...this.data});
    },

    setOptions(options) {
      const opt = { ...options };
      opt.title.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.yAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.xAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.legend.itemStyle.color = this.isDark ? '#FFFFFF' : '#333333';
      return opt;
    },
  }
};
</script>
