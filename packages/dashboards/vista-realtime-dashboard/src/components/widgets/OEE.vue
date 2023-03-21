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
      class="font-weight-bold d-flex justify-space-between"
      style="background: #85E783; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        M78 OEE
      </span>
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        Running
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex h-full justify-space-between">
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Utilization</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{utilization > 0 ?  utilization : 0.00}}%
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Efficiency</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              {{efficiency > 0 ? efficiency : 0.00}}%
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Quality</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
            >
              {{quality > 0 ? quality : 0.00}}%
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions } from 'vuex';

export default {
  name: 'OEE',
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
      utilization: null,
      efficiency: null,
      quality: null,
      timeInterval: null,
    };
  },
  computed: {},
  watch: {},
  async mounted() {
    this.sseInit();
    await this.fetchOEEReports();
    this.timeInterval = setInterval(async () => {
      await this.fetchOEEReports();
    }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  methods: {
    ...mapActions('realtimeStatusDashboard', ['getYeildToday', 'getCurrentBatch', 'getBusinessHours']),
    async fetchOEEReports() {
      const site = parseInt(localStorage.getItem('siteId'), 10);
      const startDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      const endDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      if (!this.currentShiftStart) {
        await this.getBusinessHours();
      }
      const batchInfo = await this.getCurrentBatch();
      if (batchInfo && batchInfo.length) {
        const batchNumber = `{${batchInfo[0].batchnumber}}`;
        const report = await this.getYeildToday({
          siteid: site,
          batchnumberVal: batchNumber,
          start: startDate,
          end: endDate,
        });
        if (report) {
          let sumofEfficiencyweight = 0;
          let sumofQualityweight = 0;
          // eslint-disable-next-line
          for (let index = 0; index < report.reportData.length; index++) {
            const element = report.reportData[index];
            if (element.producttype === 'Good') {
              sumofQualityweight += element.weight;
            }
            sumofEfficiencyweight += element.weight;
          }
          this.efficiency = ((sumofEfficiencyweight / batchInfo[0].receivingweight) * 100)
            .toFixed(2);
          this.quality = ((sumofQualityweight / batchInfo[0].receivingweight) * 100).toFixed(2);
        } else {
          this.efficiency = 0;
          this.quality = 0;
        }
      }
    },
    sseInit() {
      this.sseClient = new EventSource('/sse/asm');
      this.readyState = this.sseClient.readyState;
      this.sseClient.onopen = () => {
        if (this.timeout != null) {
          clearTimeout(this.timeout);
        }
      };
      this.sseClient.addEventListener('shift', (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        this.setShiftEventData(eventData);
      });
      this.sseClient.addEventListener('plan', (e) => {
        this.readyState = e.target.readyState;
        const eventData = JSON.parse(JSON.parse(e.data));
        this.setPlanEventData(eventData);
      });
      this.sseClient.onerror = (event) => {
        this.readyState = event.target.readyState;
        this.sseClient.close();
        this.reconnectSse();
      };
    },
    reconnectSse() {
      let sseOK = false;
      if (this.sseClient === null) {
        sseOK = false;
      } else {
        sseOK = (this.sseClient.readyState !== EventSource.CLOSED);
      }
      this.readyState = this.sseClient.readyState;
      if (!sseOK) {
        this.sseInit();
      }
    },
    async setShiftEventData(data) {
      // eslint-disable-next-line
      const { actm_sum, availabletime} = data;
      // eslint-disable-next-line
      this.utilization = ((actm_sum / availabletime) * 100).toFixed(2);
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
