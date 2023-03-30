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
        Production Status
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex justify-space-between">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Batch number
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{batchNumber}}
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >Shift Target</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{shiftTarget > 0 ? shiftTarget : 0}}
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
              Plan Qty / Actual Qty
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              {{plannedQuantity}} / {{actualQuantity}}
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >Shift Actual</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              {{shiftActual > 0 ? shiftActual : 0}}
            </div>
          </div>
        </div>
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            class="text-center"
          >
            Efficiency
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="efficiencyPlan"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
          <span class="font-weight-medium" style="color: #fff;">{{efficiencyPlan}}%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'ProductionStatus',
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
      batchNumber: null,
      shiftTarget: null,
      shiftActual: null,
      plannedQuantity: null,
      actualQuantity: null,
      efficiencyPlan: null,
    };
  },
  computed: {
    ...mapState('realtimeStatusDashboard', ['currentShiftName', 'currentShiftEnd']),
  },
  watch: {},
  async mounted() {
    this.sseInit();
    await this.getBusinessHours();
    await this.fetchReportsData();
  },
  methods: {
    ...mapActions('realtimeStatusDashboard', ['getShiftDetails', 'getCurrentBatch', 'getProductionStatus', 'getBusinessHours']),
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
      const { targetQty, qty } = data;
      this.shiftTarget = targetQty;
      this.shiftActual = qty;
    },
    async setPlanEventData(data) {
      const { partname, plannedquantity, qty } = data;
      this.batchNumber = partname;
      this.plannedQuantity = plannedquantity;
      this.actualQuantity = qty;
      this.efficiencyPlan = ((qty / plannedquantity) * 100) > 0
        ? ((qty / plannedquantity) * 100).toFixed(2) : 0;
    },
    async fetchReportsData() {
      const site = parseInt(localStorage.getItem('siteId'), 10);
      const batchInfo = await this.getCurrentBatch();
      const startDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      const endDate = parseInt((new Date().toISOString().split('T')[0]).replaceAll('-', ''), 10);
      if (batchInfo && batchInfo.length) {
        const batchNumber = `{${batchInfo[0].batchnumber}}`;
        const reportShift = await this.getShiftDetails({
          siteid: site,
          shiftVal: this.currentShiftName,
          dateVal: startDate,
        });
        if (reportShift && reportShift.machines && reportShift.machines.length) {
          const findMachineIndex = reportShift.machines.findIndex((obj) => obj.machinename
            === batchInfo[0].machinename);
          if (findMachineIndex >= 0) {
            const productionIndex = reportShift.machines[findMachineIndex].production
              .findIndex((ele) => ele.partname === batchInfo[0].batchnumber);
            if (productionIndex >= 0) {
              this.shiftActual = reportShift.machines[findMachineIndex].production[productionIndex]
                .produced;
              this.shiftTarget = reportShift.machines[findMachineIndex].production[productionIndex]
                .timeTarget;
            } else {
              this.shiftTarget = 0;
              this.shiftActual = 0;
            }
          } else {
            this.shiftTarget = 0;
            this.shiftActual = 0;
          }
        } else {
          this.shiftTarget = 0;
          this.shiftActual = 0;
        }
        const payload = {
          siteid: site,
          batchnumberVal: batchNumber,
          start: startDate,
          end: endDate,
        };
        const report = await this.getProductionStatus(payload);
        if (report && report.reportData) {
          this.batchNumber = batchInfo[0].batchnumber;
          this.plannedQuantity = report.reportData.plannedquantity;
          this.actualQuantity = report.reportData.actualquantity;
          this.efficiencyPlan = ((report.reportData.actualquantity
            / report.reportData.plannedquantity) * 100) > 0 ? ((report.reportData.actualquantity
            / report.reportData.plannedquantity) * 100).toFixed(2) : 0;
        } else {
          this.batchNumber = 0;
          this.plannedQuantity = 0;
          this.actualQuantity = 0;
          this.efficiencyPlan = 0;
        }
      } else {
        this.batchNumber = 0;
        this.shiftTarget = 0;
        this.shiftActual = 0;
        this.plannedQuantity = 0;
        this.actualQuantity = 0;
        this.efficiencyPlan = 0;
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
