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
        Through Put / Yield
      </span>
    </v-card-title>
    <v-card-text
      style="line-height: normal;"
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div class="d-flex justify-space-between">
        <div
          class="d-flex flex-column justify-space-between"
          style="width: 49%;"
        >
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Throughput (KG/HR)
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              {{ throughput }}
            </div>
          </div>
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Birds / HR
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              {{ birds }}
            </div>
          </div>
        </div>
        <div style="width: 49%;" class="text-center">
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            class="text-center"
          >
            Yield % (Last Batch)
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="yieldPercent"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
            <span class="font-weight-medium" style="color: #fff;">{{yieldPercent}}%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'ThroughPutYield',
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
      throughput: null,
      birds: null,
      yieldPercent: null,
      timeInterval: null,
    };
  },
  computed: {
    ...mapState('realtimeStatusDashboard', ['shiftDurationSum', 'siteId']),
  },
  watch: {},
  async mounted() {
    await this.fetchThroughputReports();
    this.timeInterval = setInterval(async () => {
      await this.fetchThroughputReports();
    }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  methods: {
    ...mapActions('realtimeStatusDashboard', ['getThroughputData', 'getLastBatch', 'getBusinessHours']),
    async fetchThroughputReports() {
      const site = parseInt(localStorage.getItem('siteId'), 10);
      const startDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      const endDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      if (!this.shiftDurationSum) {
        await this.getBusinessHours();
      }
      const batchInfo = await this.getLastBatch();
      if (batchInfo && batchInfo.length) {
        const singleBatchDetails = batchInfo && batchInfo.length && batchInfo[0] ? batchInfo[0] : '';
        const batchNumber = `{${singleBatchDetails.batchnumber}}`;
        const reportData = await this.getThroughputData({
          siteid: site,
          batchnumberVal: batchNumber,
          start: startDate,
          end: endDate,
        });
        if (reportData) {
          const noofhours = this.shiftDurationSum / 3600000;
          this.throughput = (reportData.reportData.producedweight / noofhours).toFixed(2);
          this.birds = (reportData.reportData.birdcount / noofhours).toFixed(2);
          const yeildPer = ((reportData.reportData.producedweightbatch
          / singleBatchDetails.receivingweight) * 100).toFixed(2);
          this.yieldPercent = yeildPer > 0 ? yeildPer : 0;
        }
      } else {
        this.throughput = 0;
        this.birds = 0;
        this.yieldPercent = 0;
      }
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
