<template>
  <v-card
    flat
    class="accent product-widget-card"
    style="height:100%;border-radius:10px;"
  >
    <v-card-title :class="cardTitleClass" class="pw-title">
      <span class="pw-title-name">{{ widgetData.widgetName }}</span>
    </v-card-title>

    <v-card-text class="pw-body">
      <div v-if="showEmptyState" class="pw-empty-state">
        Plan not available
      </div>

      <template v-else>
        <div v-if="showGroupedProductionStatus" class="pw-grouped">
          <div class="pw-group">
            <div class="pw-group-title">
              <span>{{ widgetLabels.byPlan }}</span>
              <span>{{ widgetLabels.actualPlan }}</span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.totalGoodPieces }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('actualvsplan', '0/0') }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.totalCapProduced }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('actualquantity', 0) }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">
                {{ widgetLabels.totalGoodCapAtEndOfLine }}
              </span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('planWiseActual', 0) }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.scrapKgs }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ getProductValue('scrap', 0) }}
              </span>
            </div>
          </div>

          <div class="pw-group">
            <div class="pw-group-title">
              <span>{{ widgetLabels.byShift }}</span>
              <span>{{ widgetLabels.actualPlan }}</span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.totalGoodPieces }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('actualvstarget', '0/0') }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.totalCapProduced }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('actualquantity', 0) }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">
                {{ widgetLabels.totalGoodCapAtEndOfLine }}
              </span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('actualquantity', 0) }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.scrapKgs }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ getProductValue('scrap', 0) }}
              </span>
            </div>
          </div>

          <div class="pw-group-footer">
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.eta }}</span>
              <span class="mw-metric-value title font-weight-medium">
                {{ formatProductValue('etaRead', '-') }}
              </span>
            </div>
            <div class="pw-group-row">
              <span class="mw-metric-label caption">{{ widgetLabels.nextPlan }}</span>
              <span class="mw-metric-value title font-weight-medium">{{ nextPlanText }}</span>
            </div>
          </div>
        </div>

        <template v-else>
        <!-- Product name -->
        <div v-if="product" class="pw-product-block">
          <div class="mw-metric-label caption">{{ productLabel }}</div>
          <div class="pw-product-name body-2 font-weight-medium">{{ product }}</div>
        </div>

        <!-- Metrics area -->
        <div class="pw-metrics-row">
          <!-- Primary metrics column -->
          <div class="pw-metrics">
            <div
              v-for="(secondary, index) in secondaries"
              :key="`s-${index}`"
              class="pw-metric-item"
            >
              <div class="mw-metric-label caption">{{ secondary.label || '' }}</div>
              <div class="mw-metric-value title font-weight-medium">
                {{ formatProductValue(secondary.name, secondary.default) }}
              </div>
            </div>
          </div>

          <!-- Secondary metrics column (resin/scrap) -->
          <div v-if="secondaries1.length" class="pw-metrics pw-metrics--sm">
            <div
              v-for="(secondary, index) in secondaries1"
              :key="`s1-${index}`"
              class="pw-metric-item"
            >
              <div class="mw-metric-label caption">{{ secondary.label || '' }}</div>
              <div class="pw-metric-value-sm title font-weight-medium">
                {{ formatProductValue(secondary.name, secondary.default) }}
              </div>
            </div>
          </div>

          <!-- Gauge column -->
          <div v-if="widgetData.guagechartflag === true" class="mw-gauge">
            <div v-if="tertiary" class="mw-gauge-label caption">{{ tertiary.label }}</div>
            <gauge-chart
              v-if="tertiary"
              :actual="getProductValue(tertiary.name, tertiary.default)"
            />
          </div>
        </div>
        </template>
      </template>
    </v-card-text>
  </v-card>
</template>

<script>
import moment from 'moment';
import numeral from 'numeral';
import { mapState } from 'vuex';
import { isTerminalPlanStatus } from '../../utils/planning.util';
import GaugeChart from '../charts/GaugeChart.vue';

export default {
  name: 'ProductWidget',
  components: { GaugeChart },
  props: { widgetData: { type: Object, required: true } },
  computed: {
    ...mapState('singleMachineDashboard', [
      'label',
      'inProgressData',
      'isLineDashboard',
      'machineData',
      'machineName',
      'machines',
      'nextplandata',
    ]),
    ...mapState('singleMachineDashboard/productionStatus', ['productionstatus']),
    isProductionStatusWidget() {
      return this.widgetData.widgetName === 'PRODUCTION STATUS - Shift';
    },
    showGroupedProductionStatus() {
      return this.isProductionStatusWidget && this.widgetData.labels;
    },
    widgetLabels() {
      return this.widgetData.labels || {};
    },
    selectedLineMachines() {
      if (!this.isLineDashboard) {
        return this.machines || [];
      }

      return (this.machines || []).filter((machine) => machine.linename === this.machineName);
    },
    selectedLineMachineMaster() {
      if (!this.isLineDashboard) {
        return this.machineData || [];
      }
      console.log('productWidet', this.machineData);
      return (this.machineData || []).filter((machine) => machine.linename === this.machineName);
    },
    productionMachine() {
      return this.selectedLineMachines.find((machine) => machine.isproduction === true) || null;
    },
    capProducedMachine() {
      const sequenceMachine = this.selectedLineMachineMaster.find((machine) => (
        Number(machine.sequence) === 1
      ));

      return this.selectedLineMachines.find((machine) => (
        machine.machinename === sequenceMachine?.machinename
      )) || sequenceMachine || null;
    },
    rejectionMachine() {
      return this.selectedLineMachines.find((machine) => machine.isrejection === true) || null;
    },
    productionPlanActual() {
      return this.formatNumber(this.getMachineValue(this.productionMachine, [
        'planWiseActual',
        'produced',
        'producedqty',
      ]));
    },
    productionShiftActual() {
      return this.formatNumber(this.getMachineValue(this.productionMachine, [
        'actualquantity',
        'produced',
        'producedqty',
      ]));
    },
    capProducedPlanActual() {
      return this.formatNumber(this.getMachineValue(this.capProducedMachine, [
        'planWiseActual',
        'produced',
        'producedqty',
      ]));
    },
    capProducedShiftActual() {
      return this.formatNumber(this.getMachineValue(this.capProducedMachine, [
        'actualquantity',
        'produced',
        'producedqty',
      ]));
    },
    scrapValue() {
      return this.formatNumber(this.getMachineValue(this.rejectionMachine, [
        'scrap',
        'rejectedqty',
        'rejected',
      ]));
    },
    nextPlanText() {
      if (!this.nextplandata || isTerminalPlanStatus(this.nextplandata.status)) {
        return 'N/A - 0';
      }

      return `${this.nextplandata.partname || 'N/A'} - ${
        numeral(this.nextplandata.plannedquantity || 0).format('0,0')
      }`;
    },
    productData() {
      if (this.isProductionStatusWidget) {
        if (!this.inProgressData) return null;
        const data = {
          ...this.inProgressData,
          ...(this.productionstatus || {}),
        };
        return {
          ...data,
          actualvsplan: `${numeral(data.planWiseActual || 0).format('0,0')}/${
            numeral(data.plannedquantity || 0).format('0,0')}`,
          actualvstarget: `${numeral(data.actualquantity || 0).format('0,0')}/${
            numeral(data.stdproduction ?? data.timeTarget ?? 0).format('0,0')}`,
          eff: this.getShiftEfficiency(data),
        };
      }
      if (!this.nextplandata || isTerminalPlanStatus(this.nextplandata.status)) {
        return null;
      }
      return this.nextplandata;
    },
    showEmptyState() {
      return (
        (this.isProductionStatusWidget || this.widgetData.widgetName === 'NEXT PLAN')
        && !this.productData
      );
    },
    product() {
      return this.productData
        ? this.productData[this.widgetData.colsToDisplay.production]
        : '';
    },
    productLabel() {
      const key = this.isProductionStatusWidget
        ? 'PRODUCTIONSTATUS' : 'NEXTPLAN';
      return this.label?.[key]?.production || 'PART NAME';
    },
    secondaries() {
      const key = this.isProductionStatusWidget
        ? 'PRODUCTIONSTATUS' : 'NEXTPLAN';
      const labels = (this.label && this.label[key] && this.label[key].secondary) || [];
      return (this.widgetData.colsToDisplay.secondary || []).map((item, index) => ({
        ...item,
        label: labels[index] || item.name,
      }));
    },
    secondaries1() {
      const labels = this.label?.PRODUCTIONSTATUS?.secondary1 || [];
      return (this.widgetData.colsToDisplay.secondary1 || []).map((item, index) => ({
        ...item,
        label: labels[index] || item.name,
      }));
    },
    tertiary() {
      const { tertiary } = this.widgetData.colsToDisplay;
      if (!tertiary) return null;
      return {
        ...tertiary,
        label: this.label?.PRODUCTIONSTATUS?.eff || 'EFF',
      };
    },
    cardTitleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      const color = this.productData?.machinestatus === 'DOWN' ? 'error' : 'primary';
      return `${color} py-1 ${size} font-weight-medium pw-title`;
    },
  },
  methods: {
    getShiftEfficiency(data) {
      const produced = Number(
        data?.actualquantity
        ?? data?.produced
        ?? 0,
      );
      const timeTarget = Number(
        data?.stdproduction
        ?? data?.timeTarget
        ?? 0,
      );

      if (!timeTarget) {
        return 0;
      }

      return Math.round((produced / timeTarget) * 100);
    },
    formatNumber(value) {
      return typeof value === 'string' ? value : numeral(value).format('0,0');
    },
    formatDateTime(value) {
      if (value === undefined || value === null || value === '') {
        return '-';
      }

      const numericValue = Number(value);
      const dateValue = Number.isFinite(numericValue) ? numericValue : value;
      const formatted = moment(dateValue);

      return formatted.isValid() ? formatted.format('MMM D, HH:mm') : `${value}`;
    },
    formatProductValue(name, defaultValue) {
      const value = this.getProductValue(name, defaultValue);

      if (name === 'scheduledstart' || name === 'scheduledend' || name === 'actualstart' || name === 'actualend') {
        return this.formatDateTime(value);
      }

      if (name === 'resinweight') {
        return typeof value === 'string' ? value : numeral(value).format('0,0.000');
      }

      return this.formatNumber(value);
    },
    getProductValue(name, defaultValue) {
      return this.productData && this.productData[name] !== undefined
        ? this.productData[name]
        : defaultValue;
    },
    getMachineValue(machine, fields) {
      const production = Array.isArray(machine?.production)
        ? machine.production[0]
        : null;
      const source = {
        ...(production || {}),
        ...(machine || {}),
      };
      const field = fields.find((name) => (
        source[name] !== undefined
        && source[name] !== null
        && `${source[name]}`.trim() !== ''
      ));

      return field ? source[field] : 0;
    },
  },
};
</script>

<style>
/* ── Product Widget ── */
.product-widget-card {
  display: flex;
  flex-direction: column;
}

.product-widget-card .pw-title {
  flex: 0 0 auto;
  padding: 4px 12px !important;
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  min-height: 40px;
  overflow: hidden;
  word-break: normal !important;
}

.pw-title-name {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: normal;
  width: 100%;
}

.product-widget-card .pw-body {
  flex: 1 1 0;
  padding: 8px 14px !important;
  display: flex !important;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  gap: 4px;
}

.pw-product-block {
  flex-shrink: 0;
  overflow: hidden;
}

.pw-product-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--sw-text);
}

.pw-metrics-row {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  overflow: hidden;
}

.pw-metrics {
  flex: 0 0 42%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  overflow: hidden;
}

.pw-metrics--sm {
  flex: 0 0 22%;
  gap: 8px;
}

.pw-metrics--sm .mw-metric-label {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
  line-height: 1.15;
}

.pw-metric-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
}

.pw-metric-value-sm {
  color: var(--sw-text);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pw-grouped {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  min-height: 0;
  gap: 20px;
  color: var(--sw-text);
}

.pw-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pw-group-title,
.pw-group-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(110px, 0.75fr);
  gap: 15px;
  align-items: baseline;
}

.pw-group-title {
  font-weight: 700;
}

.pw-group-row {
  min-height: 30px;
}

.pw-group-row span:first-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pw-group-row span:last-child,
.pw-group-title span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pw-group-footer {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pw-empty-state {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--sw-muted);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.3px;
  text-transform: uppercase;
}
</style>
