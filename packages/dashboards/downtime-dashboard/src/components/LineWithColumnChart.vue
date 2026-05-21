<template>
  <v-card
    flat
    outlined
    rounded="lg"
    height="100%"
    class="flex"
    color="cardbg"
    elevation="10"
  >
    <v-card-title
      color="primary"
      :style="`padding: calc(${scale} * 0.4rem);
        line-height: calc(${scale} * 0.75rem);
        font-size: calc(${scale} * 0.7rem);`"
      class="font-weight-medium"
    >
      <div class="d-flex justify-space-between w-full titlecolor--text">
        <span>
          {{ widgettitle === 'Live' ? widgettitle : '' }}
        </span>
        <span class="subtitlecolor--text">{{ now }}</span>
      </div>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.25rem);`"
      style="height: 90%; line-height: normal;"
    >
      <WidgetLoading v-if="loading" />
      <div
        :style="`
          height: 100%;
          font-size: calc(${scale} * 0.5rem);
          line-height: calc(${scale} * 0.75rem);
        `"
        v-else
      >
        <div class="d-flex justify-space-between w-full subtitlecolor--text">
          <span>DOWNTIME MINS</span>
          <span style="color: #21CE99;">DOWNTIME %</span>
        </div>
        <highcharts
          :options="options"
          style="height: 90%; width: 100%;"
          :key="uuid"
        ></highcharts>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';
import WidgetLoading from './WidgetLoading.vue';

export default {
  name: 'LineWithColumnChart',

  props: {
    widgettitle: {
      type: String,
    },
    scale: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    WidgetLoading,
  },
  data() {
    return {
      uuid: 'sdfs',
      options: {
        chart: {
          zoomType: 'xy',
        },
        title: {
          text: '',
        },
        plotOptions: {
          series: {
            borderWidth: 0,
            dataLabels: {
              enabled: true,
              style: {
                color: '#ffffff',
              },
            },
          },
        },
        xAxis: {
          categories: [],
          labels: {
            style: {
              color: '#B9BABB',
            },
          },
          type: 'category',
          crosshair: true,
          title: {
            text: '',
          },
        },
        yAxis: [{
          title: {
            text: '',
            style: {
              color: '',
            },
          },
          labels: {
            style: {
              color: '#B9BABB',
            },
          },
          gridLineColor: '#646A7B',
        }, {
          title: {
            text: '',
            style: {
              color: '',
            },
          },
          labels: {
            style: {
              color: '#646A7B',
            },
          },
          opposite: true,
          gridLineColor: '#646A7B',
        }],
        legend: {
          enabled: false,
        },
        tooltip: {
          shared: true,
        },
        series: [],
      },
      now: '',
      currentimeinterval: null,
    };
  },
  computed: {
    ...mapState(['serverTime', 'theme']),
    ...mapGetters(['activeTheme']),
  },
  watch: {
    scale(val) {
      this.adjustSize(val);
      this.createUUID();
    },
  },
  mounted() {
    this.setTime();
    this.currentimeinterval = setInterval(async () => {
      this.setTime();
    }, 60000);
  },
  destroyed() {
    clearInterval(this.currentimeinterval);
  },
  methods: {
    ...mapActions(['getServerTime']),
    assignData(result) {
      this.options.xAxis.categories = result.categories;
      this.options.series = result.series;
      this.createUUID();
    },
    adjustSize(scale) {
      const lablesize = 8 * scale;
      const padding = 15 * scale;
      const xlabels = {
        reserveSpace: true,
        y: padding,
        style: {
          color: this.theme.themes[this.activeTheme].subtitlecolor,
          fontSize: lablesize,
        },
      };
      const ylables = {
        style: {
          color: this.theme.themes[this.activeTheme].subtitlecolor,
          fontSize: lablesize,
        },
      };
      this.options.xAxis.labels = xlabels;
      this.options.yAxis[0].labels = ylables;
      this.options.yAxis[1].labels = ylables;
      this.options.plotOptions.series.dataLabels.style.fontSize = lablesize;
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
    async setTime() {
      await this.getServerTime();
      this.now = this.dateFormat();
    },
    dateFormat() {
      const date = new Date(this.serverTime);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
      const currentHours = date.getHours();
      const currentMin = date.getMinutes();
      const hour = (`0${currentHours}`).slice(-2);
      const min = (`0${currentMin}`).slice(-2);
      return `${day} ${month} ${year} | ${hour}:${min}`;
    },
  },
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
