<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.3rem);`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{ title }}
      </span>
    </v-card-title>
    <v-card-text style="height: 90%; padding: 0; line-heght: normal;">
      <highcharts
        :options="options"
        :style="`height: calc(${scale} * 9.6rem);`"
        :key="uuid"
      ></highcharts>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'LineChart',

  props: {
    title: {
      type: String,
    },
    scale: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
    },
  },

  data() {
    return {
      uuid: 'uuid',
      options: {
        chart: {
          type: 'column',
        },
        title: {
          text: '',
        },
        xAxis: {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
          labels: {
            style: {
              color: '#FFFFFF',
            },
          },
          type: 'category',
          crosshair: true,
          title: {
            text: '',
          },
        },
        yAxis: {
          title: {
            text: this.unit,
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
        series: [
          {
            name: 'Count',
            zIndex: 0,
            color: '#21C77C',
            data: [256, 300, 150, 239, 290],
          },
        ],
      },
    };
  },
  computed: {},
  watch: {
    scale() {
      this.createUUID();
    },
  },
  mounted() {},
  methods: {
    ...mapActions('report', ['executeReport']),
    async fetchData(payload, reportName) {
      const response = await this.executeReport({
        reportName,
        payload,
      });
      console.log(response);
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
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
