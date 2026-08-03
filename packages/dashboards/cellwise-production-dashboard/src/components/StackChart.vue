<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="cardbg"
    class="flex"
    elevation="10"
  >
    <v-card-title
      color="primary"
      :style="`padding: calc(${scale} * 0.4rem); line-height: calc(${scale} * 0.75rem)`"
      class="font-weight-medium titlecolor--text"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{ widgettitle }}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.25rem);`"
      style="height: 90%; line-height: normal;"
    >
      <WidgetLoading v-if="loading" />
      <highcharts
        :options="options"
        style="height: 100%; width: 100%;"
        :key="uuid"
        v-else
      ></highcharts>
    </v-card-text>
  </v-card>
</template>

<script>
import WidgetLoading from './WidgetLoading.vue';

export default {
  name: 'StackChart',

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
    bgcolor: {
      typs: String,
      default: '#0e1824',
    },
  },
  components: {
    WidgetLoading,
  },
  data() {
    return {
      uuid: 'uuid',
      options: {
        chart: {
          type: 'column',
          style: {
            fontFamily: 'Poppins, "Open Sans", sans-serif',
          },
        },
        title: {
          text: '',
        },
        xAxis: {
          categories: [],
          labels: {
            style: {
              color: '#FFFFFF',
            },
          },
        },
        yAxis: {
          min: 0,
          title: {
            text: '',
            style: {
              color: '#7AFC0B',
            },
          },
          labels: {
            style: {
              color: '#FFFFFF',
            },
          },
          gridLineColor: '#495767',
        },
        legend: {
          enabled: false,
        },
        plotOptions: {
          column: {
            stacking: 'normal',
            dataLabels: {
              enabled: false,
            },
          },
          series: {
            borderWidth: 0,
          },
        },
        series: [],
      },
    };
  },
  computed: {},
  watch: {
    scale(val) {
      this.adjustSize(val);
      this.createUUID();
    },
  },
  mounted() {},
  methods: {
    assignData(result) {
      this.options.xAxis.categories = result.categories;
      this.options.series = result.series;
      this.createUUID();
    },
    adjustSize(scale) {
      const lablesize = 9 * scale;
      const padding = 15 * scale;
      const xlabels = {
        reserveSpace: true,
        y: padding,
        style: {
          color: '#FFFFFF',
          fontSize: lablesize,
          fontFamily: 'Poppins, "Open Sans", sans-serif',
        },
      };
      const ylables = {
        style: {
          color: '#FFFFFF',
          fontSize: lablesize,
          fontFamily: 'Poppins, "Open Sans", sans-serif',
        },
      };
      this.options.xAxis.labels = xlabels;
      this.options.yAxis.labels = ylables;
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
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
