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
      class="font-weight-bold" style="background: #295692;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem); line-height: normal;`">
        Yield Today
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div>
        <table class="w-full" :style="`font-size: calc(${scale} * 0.7rem);`">
          <tr>
            <th class="text-left">Batch</th>
            <th>BBL %</th>
            <th>LBL %</th>
            <th>Total</th>
          </tr>
          <tr v-for="(item,index) in yeildToday" :key="index" style="color: #fff;">
            <td>{{item.batchNumber}}</td>
            <td class="text-center">{{item.bblPercentage}} %</td>
            <td class="text-center">{{item.lblPercentage}} %</td>
            <td class="text-center">{{item.totalPercentage}} %</td>
          </tr>
        </table>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'YieldToday',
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
      yeildToday: [],
      timeInterval: null,
    };
  },
  computed: {
    ...mapState('realtimeStatusDashboard', ['currentShiftStart', 'currentShiftEnd']),
  },
  watch: {},
  async mounted() {
    await this.getShifts();
    await this.fetchYeildTodayReports();
    this.timeInterval = setInterval(async () => {
      await this.getShifts();
      await this.fetchYeildTodayReports();
    }, 30000);
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  methods: {
    ...mapActions('realtimeStatusDashboard', ['getYeildToday', 'getBatches', 'getShifts', 'getBusinessHours']),
    async fetchYeildTodayReports() {
      const site = parseInt(localStorage.getItem('siteId'), 10);
      const startDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      const endDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      if (!this.currentShiftStart) {
        await this.getBusinessHours();
      }
      const batchInfo = await this.getBatches();
      const batchNumbers = [];
      if (batchInfo && batchInfo.length) {
        batchInfo.forEach((element) => {
          batchNumbers.push(element.batchnumber);
        });
      }
      const allBatchNumbers = batchNumbers && batchNumbers.length > 1 ? batchNumbers.join(',') : batchNumbers[0];
      const batchNumber = `{${allBatchNumbers}}`;
      const report = await this.getYeildToday({
        siteid: site,
        batchnumberVal: batchNumber,
        start: startDate,
        end: endDate,
      });
      if (report) {
        const yeildTodayListData = [];
        if (batchInfo && batchInfo.length) {
          // eslint-disable-next-line
          for (let index1 = 0; index1 < batchInfo.length; index1++) {
            const batchObj = batchInfo[index1];
            let sumofweight = 0;
            let bblPercentage = 0;
            let lblPercentage = 0;
            const obj = {};
            // eslint-disable-next-line
            for (let index = 0; index < report.reportData.length; index++) {
              const element = report.reportData[index];
              if (element.batchnumber === batchObj.batchnumber) {
                obj.batchNumber = element.batchnumber;
                if (element.productname === 'BBL') {
                  bblPercentage = ((element.weight / batchObj.receivingweight) * 100).toFixed(2) > 0
                    ? ((element.weight / batchObj.receivingweight) * 100).toFixed(2)
                    : 0;
                }
                if (element.productname === 'LBL') {
                  lblPercentage = ((element.weight / batchObj.receivingweight) * 100).toFixed(2) > 0
                    ? ((element.weight / batchObj.receivingweight) * 100).toFixed(2)
                    : 0;
                }
                sumofweight += element.weight;
              }
            }
            obj.bblPercentage = bblPercentage;
            obj.lblPercentage = lblPercentage;
            obj.totalPercentage = ((sumofweight / batchObj.receivingweight) * 100).toFixed(2);
            yeildTodayListData.push(obj);
          }
          const filteredYeildList = yeildTodayListData.filter((obj) => obj.bblPercentage !== 0
            && obj.lblPercentage !== 0 && obj.totalPercentage !== 0);
          this.yeildToday = filteredYeildList;
        } else {
          this.yeildToday = [];
        }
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
