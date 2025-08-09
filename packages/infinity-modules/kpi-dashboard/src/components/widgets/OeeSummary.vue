<!-- eslint-disable  -->
<template>
  <v-card>
    <v-card-title primary-title>
      OPE
      <v-spacer></v-spacer>
      <div class="d-flex">
        <!-- Shift Production Button -->
        <v-btn icon @click="$emit('open-dialog', 'production')">
          <v-tooltip bottom>
            <template #activator="{ on, attrs }">
              <v-icon v-on="on" v-bind="attrs">mdi-factory</v-icon>
            </template>
            Show Shift Production
          </v-tooltip>
        </v-btn>
        <!-- Shift Downtime Button -->
        <v-btn icon @click="$emit('open-dialog', 'downtime')">
          <v-tooltip bottom>
            <template #activator="{ on, attrs }">
              <v-icon v-on="on" v-bind="attrs">mdi-clock-alert</v-icon>
            </template>
            Show Shift Downtime
          </v-tooltip>
        </v-btn>

      </div>
    </v-card-title>
    <v-card-text class="text-center" v-if="thisShiftSummary && previousShiftSummary">
      <v-progress-circular size="180" :value="thisShiftOee" button width="15" color="primary" rotate="-90">
        <div class="display-1">
          {{ opePer + '%' }}
        </div>
        <div>
          <!-- <v-icon :color="getColor(opePer)">
            {{ getIcon(oeeDiff) }}
          </v-icon>
          <span :class="`caption ${getColor(opePer)}--text`" style="margin-left: -8px;">
          100
          </span> -->
        </div>
      </v-progress-circular>
      <div class="headline mt-2">
        OPE
      </div>
      <v-tabs grow center-active show-arrows class="mt-4" v-model="tab" icons-and-text>
        <v-tab class="text-none custom-font" >
          Utilization
          <span class="headline font-weight-medium">
            {{ totalUtilizationCal + `%` }}
            <!-- <v-icon :color="getColor(aDiff)" class="mt-1">
              {{ getIcon(aDiff) }}
            </v-icon>
            <span :class="`caption ${getColor(aDiff)}--text`" style="margin-left: -8px;">
              {{ totalUtilizationCal }}
            </span> -->
          </span>
        </v-tab>
        <v-tab class="text-none custom-font">
          Cycle Time Efficiency
          <span class="headline font-weight-medium">
            {{cycleTime + `%` }}
            <!-- <v-icon :color="getColor(pDiff)" class="mt-1">
              {{ getIcon(pDiff) }}
            </v-icon>
            <span :class="`caption ${getColor(pDiff)}--text`" style="margin-left: -8px;">
              {{ pDiffText }}
            </span> -->
          </span>
        </v-tab>
        <v-tab class="text-none custom-font">
          OPE
          <span class="headline font-weight-medium">
            {{ opePer + '%' }}
            <!-- <v-icon :color="getColor(qDiff)" class="mt-1">
              {{ getIcon(opePer) }}
            </v-icon>
            <span :class="`caption ${getColor(qDiff)}--text`" style="margin-left: -8px;">
             100  
            </span> -->
          </span>
        </v-tab>
      </v-tabs>
      <v-row v-if="tab === 0">
        <!-- <v-col cols="12">
          <availability-comparision :thisMachines="thisShiftSummarynew.result1" />
        </v-col> -->
                <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'availability-comparision' }"
    :style="fullScreenCard === 'availability-comparision' ? {} : { height: '500px' }"
    data-card-id="availability-comparision"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'availability-comparision'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('availability-comparision')"
    >
      <v-icon>
        {{ fullScreenCard === 'availability-comparision' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <availability-comparision
      :thisMachines="thisShiftSummarynew.result1"
      ref="availability-comparisionChartRef"
    />
  </v-card>
</v-col>
        <!-- <v-col cols="12" v-if="downtimeByMachine">
          <highcharts class="mt-4" :options="downtimeByMachineOptions"></highcharts>
        </v-col> -->
        <v-col cols="12" v-if="downtimeByMachine">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'downtime' }"
    :style="fullScreenCard === 'downtime' ? {} : { height: '500px' }"
    data-card-id="downtime"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'downtime'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('downtime')"
    >
      <v-icon>
        {{ fullScreenCard === 'downtime' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <div ref="downtimeChartContainer" style="width: 100%; height: 100%;">
      <highcharts
        class="mt-4"
        ref="downtimeChartRef"
        :options="downtimeByMachineOptions"
        style="width: 100%; height: 100%;"
      />
    </div>
  </v-card>
</v-col>

        <!-- <v-col cols="12" xl="6" v-if="downtimeByReason">
          <highcharts class="mt-4" :options="downtimeByReasonOptions"></highcharts>
        </v-col> -->
      </v-row>
      <v-row v-else-if="tab === 1">
        <!-- <v-col cols="12">
          <performance-comparision :thisMachines="thisCycleTimeAnalysis.convertedData" />
        </v-col> -->
                <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'performance-comparision' }"
    :style="fullScreenCard === 'performance-comparision' ? {} : { height: '500px' }"
    data-card-id="performance-comparision"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'performance-comparision'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('performance-comparision')"
    >
      <v-icon>
        {{ fullScreenCard === 'performance-comparision' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <performance-comparision
      :thisMachines="thisCycleTimeAnalysis.convertedData"
      ref="performance-comparisionChartRef"
    />
  </v-card>
</v-col>
        <!-- <v-col cols="12">
          <MachineCycleTable />
        </v-col> -->
        <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'MachineCycleTable' }"
    :style="fullScreenCard === 'MachineCycleTable' ? {} : { height: '500px' }"
    data-card-id="MachineCycleTable"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'MachineCycleTable'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('MachineCycleTable')"
    >
      <v-icon>
        {{ fullScreenCard === 'MachineCycleTable' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <MachineCycleTable ref="MachineCycleTableRef" />
  </v-card>
</v-col>

        <!-- <v-col cols="12" xl="6" v-if="productionByMachine">
          <highcharts class="mt-4" :options="productionByMachineOptions"></highcharts>
        </v-col> -->
        <!-- <v-col cols="12" xl="6" v-if="targetByMachine">
          <highcharts class="mt-4" :options="targetByMachineOptions"></highcharts>
        </v-col> -->
      </v-row>
      <v-row v-if="tab === 2">
        <!-- <v-col cols="12">
          <quality-comparision :thisMachines="thisTargetActual.result2" />
        </v-col> -->
           <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'quality-comparision' }"
    :style="fullScreenCard === 'quality-comparision' ? {} : { height: '500px' }"
    data-card-id="quality-comparision"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'quality-comparision'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('quality-comparision')"
    >
      <v-icon>
        {{ fullScreenCard === 'quality-comparision' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <quality-comparision
      :thisMachines="thisTargetActualc.updatedResult2"
      ref="quality-comparisionChartRef"
    />
  </v-card>
</v-col>
      <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'shiftwise' }"
    :style="fullScreenCard === 'shiftwise' ? {} : { height: '500px' }"
    data-card-id="shiftwise"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'shiftwise'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('shiftwise')"
    >
      <v-icon>
        {{ fullScreenCard === 'shiftwise' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <shiftwise
      :thisMachines="thisTargetproduceShift.updatedResultShiftwise"
      ref="shiftwiseChartRef"
    />
  </v-card>
</v-col>

        <!-- <v-col cols="12">
          <TaegerActual :thisMachines="thisTargetActual.result2" />
        </v-col> -->
           
   <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'TaegerActual' }"
    :style="fullScreenCard === 'TaegerActual' ? {} : { height: '500px' }"
    data-card-id="TaegerActual"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'TaegerActual'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('TaegerActual')"
    >
      <v-icon>
        {{ fullScreenCard === 'TaegerActual' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <TaegerActual
      :thisMachines="thisTargetActual.result2"
      ref="TaegerActualChartRef"
    />
  </v-card>
</v-col>
  <!-- <v-col cols="12">
          <TaegerActual :thisMachines="thisTargetActual.result2" />
        </v-col> -->
          <!-- <v-col cols="12">
          <cumulative :thisMachines="thisTargetproduceculu.result3" />
        </v-col> -->
           
         <v-col cols="12">
  <v-card
    :class="{ 'fullscreen-card': fullScreenCard === 'cumulative' }"
    :style="fullScreenCard === 'cumulative' ? {} : { height: '500px' }"
    data-card-id="cumulative"
  >
    <v-btn
      v-if="!fullScreenCard || fullScreenCard === 'cumulative'"
      icon
      class="fullscreen-toggle"
      @click="toggleFullscreen('cumulative')"
    >
      <v-icon>
        {{ fullScreenCard === 'cumulative' ? 'mdi-arrow-collapse' : 'mdi-arrow-expand' }}
      </v-icon>
    </v-btn>

    <cumulative
      :thisMachines="thisTargetproduceculu.result3"
      ref="cumulativeChartRef"
    />
  </v-card>
</v-col>

  <!-- <v-col cols="12">
          <cumulative :thisMachines="thisTargetproduceculu.result3" />
        </v-col> -->
        <!-- <v-col cols="12" xl="6" v-if="rejectionByReason">
          <highcharts class="mt-4" :options="rejectionByReasonOptions"></highcharts>
        </v-col> -->
      </v-row>
    </v-card-text>
    <v-card-text v-else-if="loading">
      <v-container fill-height>
        <v-row align="center" justify="center" :no-gutters="$vuetify.breakpoint.smAndDown">
          <v-col cols="12" align="center">
            <v-progress-circular indeterminate color="primary" size="72"></v-progress-circular>
          </v-col>
          <v-col cols="12" align="center">
            <span class="headline">
              {{ $t('fetchingOee') }}
            </span>
          </v-col>
        </v-row>
      </v-container>
    </v-card-text>
    <v-card-text v-else>
      <v-container fill-height>
        <v-row align="center" justify="center" :no-gutters="$vuetify.breakpoint.smAndDown">
          <v-col cols="5" align="center">
            <v-img :src="require(`@shopworx/assets/illustrations/${notFoundIllustration}.svg`)" contain />
          </v-col>
          <v-col cols="12" align="center">
            <span class="headline">
              {{ $t('noRecordsOee') }}
            </span>
          </v-col>
        </v-row>
      </v-container>
    </v-card-text>
  </v-card>
</template>
<!-- eslint-disable  -->
<script>
import { mapState } from 'vuex';
import AvailabilityComparision from './oee/AvailabilityComparision.vue';
import PerformanceComparision from './oee/PerformanceComparision.vue';
import QualityComparision from './oee/QualityComparision.vue';
import TaegerActual from './oee/TaegerActual.vue';
import MachineCycleTable from './oee/MachineCycleTable.vue';
import shiftwise from './oee/shiftwise.vue';
import cumulative from './oee/cumulative.vue';


export default {
  name: 'OeeSummary',
  components: {
    AvailabilityComparision,
    PerformanceComparision,
    QualityComparision,
    TaegerActual,
    MachineCycleTable,
    shiftwise,
    cumulative
  },
  data() {
    return {
      fullScreenCard: null,
      tab: 2,
      downtimeByMachineOptions: {},
      downtimeByReasonOptions: {},
      productionByMachineOptions: {},
      targetByMachineOptions: {},
      rejectionByMachineOptions: {},
      rejectionByReasonOptions: {},
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('kpiDashboard', [
      'loading',
      'cycleTime',
      'thisShiftSummary',
      'opePer',
      'thisShiftSummarynew',
      'thisTargetActual',
      'thisTargetActualc',
      'previousShiftSummary',
      'downtimeByMachine',
      'downtimeByReason',
      'productionByMachine',
      'targetByMachine',
      'rejectionByMachine',
      'rejectionByReason',
      'thisCycleTimeAnalysis',
      'thisTargetproduceShift',
      'thisTargetproduceculu',
      'totalUtilizationCal'
    ]),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
    thisShiftA() {
      return (this.thisShiftSummary && this.thisShiftSummary.a) || 0;
    },
    thisShiftAText() {
      return `${this.roundOff(this.thisShiftA)}%`;
    },
    thisShiftP() {
      return (this.thisShiftSummary && this.thisShiftSummary.p) || 0;
    },
    thisShiftPText() {
      return `${this.roundOff(this.thisShiftP)}%`;
    },
    thisShiftQ() {
      return (this.thisShiftSummary && this.thisShiftSummary.q) || 0;
    },
    thisShiftQText() {
      return `${this.roundOff(this.thisShiftQ)}%`;
    },
    thisShiftOee() {
      return (this.thisShiftSummary && this.thisShiftSummary.oee) || 0;
    },
    thisShiftOeeText() {
      return `${this.roundOff(this.thisShiftOee)}%`;
    },
    previousShiftA() {
      return (this.previousShiftSummary && this.previousShiftSummary.a) || 0;
    },
    previousShiftP() {
      return (this.previousShiftSummary && this.previousShiftSummary.p) || 0;
    },
    previousShiftQ() {
      return (this.previousShiftSummary && this.previousShiftSummary.q) || 0;
    },
    previousShiftOee() {
      return (this.previousShiftSummary && this.previousShiftSummary.oee) || 0;
    },
    aDiff() {
      return this.thisShiftA - this.previousShiftA;
    },
    aDiffText() {
      return `${this.roundOff(Math.abs(this.aDiff))}%`;
    },
    pDiff() {
      return this.thisShiftP - this.previousShiftP;
    },
    pDiffText() {
      return `${this.roundOff(Math.abs(this.pDiff))}%`;
    },
    qDiff() {
      return this.thisShiftQ - this.previousShiftQ;
    },
    qDiffText() {
      return `${this.roundOff(Math.abs(this.qDiff))}%`;
    },
    oeeDiff() {
      return this.thisShiftOee - this.previousShiftOee;
    },
    oeeDiffText() {
      return `${this.roundOff(Math.abs(this.oeeDiff))}%`;
    },
  },
  methods: {
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
//     toggleFullscreen(card) {
//   if (this.fullScreenCard === card) {
//     this.fullScreenCard = null;
//   } else {
//     this.fullScreenCard = card;
//     this.$nextTick(() => {
//       // Optional: If your <shiftwise> exposes a `reflowChart` method via `ref`
//       this.$refs.shiftwiseChartRef?.reflowChart?.();
//        this.$refs.quality-comparisionChartRef?.reflowChart?.();
//     });
//   }
// },
//     getColor(number) {
//       let color = 'warning';
//       if (number > 0) {
//         color = 'success';
//       } else if (number < 0) {
//         color = 'error';
//       }
//       return color;
//     },
//     getIcon(number) {
//       let icon = 'mdi-minus';
//       if (number > 0) {
//         icon = 'mdi-menu-up';
//       } else if (number < 0) {
//         icon = 'mdi-menu-down';
//       }
//       return icon;
//     },
// toggleFullscreen(card) {
//   if (this.fullScreenCard === card) {
//     this.fullScreenCard = null;
//   } else {
//     this.fullScreenCard = card;
//     this.$nextTick(() => {
//       this.$refs.shiftwiseChartRef?.reflowChart?.();
//       this.$refs['quality-comparisionChartRef']?.reflowChart?.();

//       // Reflow Highcharts on fullscreen toggle
//       if (card === 'downtime') {
//         const chart = this.$refs.downtimeChartRef?.chart;
//         if (chart?.reflow) {
//           chart.reflow();
//         }
//       }
//     });
//   }
// },
toggleFullscreen(card) {
  if (this.fullScreenCard === card) {
    this.fullScreenCard = null;
  } else {
    this.fullScreenCard = card;
    this.$nextTick(() => {
      // Resize Highcharts
      this.$refs.shiftwiseChartRef?.reflowChart?.();
      this.$refs['quality-comparisionChartRef']?.reflowChart?.();
      this.$refs.downtimeChartRef?.chart?.reflow?.();

      // Resize AG Grid
      if (card === 'MachineCycleTable') {
        const component = this.$refs.MachineCycleTableRef;
        component?.gridApi?.doLayout?.();
      }
    });
  }
},
    setOptions(options) {
      const opt = { ...options };
      opt.title.style = {};
      opt.title.text = this.$t(`${options.title.text}`);
      opt.title.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.yAxis = options.yAxis.map((axis) => {
        const labels = {
          style: { color: this.isDark ? '#FFFFFF' : '#666666' },
        };
        if (axis.labels) {
          return { ...axis, labels: { ...axis.labels, ...labels } };
        }
        return {
          ...axis,
          labels,
        };
      });
      opt.xAxis.labels = {};
      opt.xAxis.labels.style = {};
      opt.xAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#666666';
      return opt;
    },
  },
  watch: {
    downtimeByMachine(val) {
      this.downtimeByMachineOptions = this.setOptions(val);
    },
    downtimeByReason(val) {
      this.downtimeByReasonOptions = this.setOptions(val);
    },
    productionByMachine(val) {
      this.productionByMachineOptions = this.setOptions(val);
    },
    targetByMachine(val) {
      this.targetByMachineOptions = this.setOptions(val);
    },
    rejectionByMachine(val) {
      this.rejectionByMachineOptions = this.setOptions(val);
    },
    rejectionByReason(val) {
      this.rejectionByReasonOptions = this.setOptions(val);
    },
    isDark() {
      this.downtimeByMachineOptions = this.setOptions(this.downtimeByMachine);
      this.downtimeByReasonOptions = this.setOptions(this.downtimeByReason);
      this.productionByMachineOptions = this.setOptions(this.productionByMachine);
      this.targetByMachineOptions = this.setOptions(this.targetByMachine);
      this.rejectionByMachineOptions = this.setOptions(this.rejectionByMachine);
      this.rejectionByReasonOptions = this.setOptions(this.rejectionByReason);
    },
  },
};
</script>

<style>
.v-progress-circular .v-progress-circular__info {
  display: block;
}
.fullscreen-card {
  position: fixed !important;
  top: 0;
  left: 0;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 9999;
  background: white;
  padding: 20px;
  box-shadow: 0px 0px 20px rgba(0, 0, 0, 0.3);
  overflow: auto;
}

.fullscreen-toggle {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10000;
}
.custom-font {
  font-family: 'Poppins', sans-serif;
}
</style>
