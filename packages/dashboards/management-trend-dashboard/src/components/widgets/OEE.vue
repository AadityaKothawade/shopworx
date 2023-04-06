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
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        M78 OEE - {{ widgettitle }}
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex justify-space-between">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`">
              Utilization
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ Math.round( utilization * 100 + Number.EPSILON ) / 100 }}%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >Efficiency</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #FFFFFF;`"
              class="font-weight-bold"
            >
            {{ efficiency }}%
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >
            Quality
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{ quality }}%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            >Yield</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
              class="font-weight-bold"
            >
              {{ yieldval }}%
            </div>
          </div>
        </div>
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 10%;`"
            class="text-center"
          >
            OEE
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="oee"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
          <span
            class="font-weight-medium"
            :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
          >{{ oee }}%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'OEEWidget',
  props: {
    machine: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      oee: 0,
      quality: 0,
      utilization: 0,
      efficiency: 0,
      yieldval: 0,
      currentdate: 0,
      timeInterval: null,
    };
  },
  computed: {
    ...mapState('user', ['activeSite']),
    widgettitle() {
      const date = new Date();
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    },
  },
  watch: {
    activeSite() {
      this.fetchData();
    },
  },
  async mounted() {
    if (this.activeSite) {
      await this.getShifts();
      this.fetchData();
      this.timeInterval = setInterval(async () => {
        await this.getShifts();
        this.fetchData();
      }, 30000);
    }
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  methods: {
    ...mapActions('report', ['executeReport']),
    ...mapActions('managementTrendDashboard', ['getShifts', 'getBatches']),
    async fetchData() {
      const response = await this.fetchReport('monthoeewidget', 'month');
      if (response) {
        try {
          const result = JSON.parse(response).reportData;
          this.oee = result.oees;
          this.efficiency = result.efficiency;
          this.utilization = result.weighinghmiin / (parseInt(this.currentdate, 10) * 18000);
          this.quality = result.quality;
          this.yieldval = result.yield;
        } catch (e) {
          console.error(e);
        }
      }
    },
    async fetchReport(reportName, trendType) {
      const batchInfo = await this.getBatches();
      const batchNumbers = [];
      if (batchInfo && batchInfo.length) {
        batchInfo.forEach((element) => {
          batchNumbers.push(element.batchnumber);
        });
      }
      const allBatchNumbers = batchNumbers && batchNumbers.length > 1 ? batchNumbers.join(',') : batchNumbers[0];
      const batchNumber = `{${allBatchNumbers}}`;
      const daterange = this.getDateRange(trendType);
      const payload = {
        siteid: this.activeSite,
        batchnumberVal: batchNumber,
        ...daterange,
      };
      const response = await this.executeReport({
        reportName,
        payload,
      });
      return response;
    },
    getDateRange(rangetype) {
      const today = new Date();
      const curr = new Date();
      if (rangetype === 'week') {
        const first = curr.getDate() - curr.getDay();
        let firstday = new Date(curr.setDate(first));
        if (firstday.getDate() > new Date().getDate()) {
          firstday = new Date(today.getFullYear(), today.getMonth(), 1);
        }
        return { start: this.dateToInt(firstday), end: this.dateToInt(today) };
      }
      if (rangetype === 'month') {
        curr.setDate(1);
        return { start: this.dateToInt(curr), end: this.dateToInt(today) };
      }
      if (rangetype === 'year') {
        curr.setDate(1);
        curr.setMonth(0);
        return { start: this.dateToInt(curr), end: this.dateToInt(today) };
      }
      return {};
    },

    dateToInt(d) {
      const date = new Date(d);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);
      this.currentdate = day;
      return parseInt(`${year}${month}${day}`, 10);
    },

    intToDate(value) {
      const str = `${value}`;
      const day = str.substring(6, 8);
      const month = str.substring(4, 6);
      const year = str.substring(0, 4);
      const date = new Date(year, parseInt(month, 10) - 1, parseInt(day, 10));
      return `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}`;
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
