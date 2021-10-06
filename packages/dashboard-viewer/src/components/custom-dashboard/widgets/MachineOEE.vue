<template>
  <div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.config.machine.name}} OEE ({{ data.config.trend.name }})
    </h1>
    <h1
      class="text-center"
      :style="`font-size: calc(${scale} * 1.2rem);`"
    >
      {{ machine.oee }}%
    </h1>
    <v-row
      no-gutters
      class="text-center"
      :style="`font-size: calc(${scale} * 1rem);`"
    >
      <v-col>
        {{ machine.a }}%
        <div>Availability</div>
      </v-col>
      <v-col>
        {{ machine.p }}%
        <div>Performance</div>
      </v-col>
      <v-col>
        {{ machine.q }}%
        <div>Quality</div>
      </v-col>
    </v-row>
    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="`height: 100%; padding-bottom: calc(${scale} * 6rem);`"
    ></highcharts>
  </div>
</template>

<script>
import { mapState } from 'vuex';

/* eslint-disable */
export default {
  name: 'machine-oee-widget',
  props: ['data', 'scale', 'render'],
  data() {
    return {
      uuid: null,
      machine: {
        oee: 92.4,
        a: 90.0,
        p: 88.2,
        q: 99.9,
      },
      options: {
        chart: {
          type: 'column',
        },
        title: {
          text: '',
          style: {
            color: '#fff',
          },
        },
        xAxis: {
          categories: [
            '08: 00 - 09: 00',
            '09: 00 - 10: 00',
            '10: 00 - 11: 00',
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
            name: 'OEE',
            data: [98.2, 92.1, 95.0],
          },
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
    // this.$set(this.options.title, 'text', this.data.config.machine.name);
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
