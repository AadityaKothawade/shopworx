<template>
  <div class="production">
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
          text: 'SWX - 1'
        },
        xAxis: {
          categories: ['01/04/2021', '02/04/2021', '03/04/2021', '04/04/2021'],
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
            text: ''
          }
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
      console.log('sdf');
    },
  },
  computed: {
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },
  mounted() {
    this.$set(this.options.chart, 'type', this.data.config.chartType.value);
    this.checkData = JSON.stringify({...this.data});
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
    }
  }
};
</script>
<style lang="scss">
.production {
  width: 100%;
  height: 100%;
  padding: 10px;
  overflow: hidden;
  background: #fff;
  border-radius: .5rem;
  box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);
  span {
    font-size: 1.5vw;
  }
}
</style>