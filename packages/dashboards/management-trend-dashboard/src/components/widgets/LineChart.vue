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
          type: 'line',
        },
        title: {
          text: '',
        },
        xAxis: {
          categories: [
            '18 Sept',
            '19 Sept',
            '20 Sept',
            '21 Sept',
            '22 Sept',
            '23 Sept',
            '24 Sept',
          ],
          labels: {
            style: {
              color: '#FFFFFF',
            },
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
        plotOptions: {
          line: {
            dataLabels: {
              enabled: true,
              color: '#FFFFFF',
            },
            enableMouseTracking: false,
          },
        },
        series: [{
          showInLegend: false,
          data: [256, 300, 150, 239, 290, 250, 260],
        }],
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
