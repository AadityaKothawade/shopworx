<template>
  <v-card
    flat
    class="accent product-widget-card"
    style="height:100%;border-radius:10px;"
  >
    <v-card-title :class="cardTitleClass" class="pw-title">
      <span class="pw-title-name">{{ widgetData.widgetName }}</span>
      <span class="pw-title-sub">{{ product }}</span>
    </v-card-title>

    <v-card-text class="pw-body">
      <!-- Primary metrics column -->
      <div class="pw-metrics">
        <div
          v-for="(secondary, index) in secondaries"
          :key="`s-${index}`"
          class="pw-metric-item"
        >
          <div class="mw-metric-label">{{ secondary.label || '' }}</div>
          <div class="mw-metric-value">
            {{ formatNumber(getProductValue(secondary.name, secondary.default)) }}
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
          <div class="mw-metric-label">{{ secondary.label || '' }}</div>
          <div class="pw-metric-value-sm">
            {{ getProductValue(secondary.name, secondary.default) }}
          </div>
        </div>
      </div>

      <!-- Gauge column -->
      <div v-if="widgetData.guagechartflag === true" class="mw-gauge">
        <div v-if="tertiary" class="mw-gauge-label">{{ tertiary.label }}</div>
        <gauge-chart
          v-if="tertiary"
          :actual="getProductValue(tertiary.name, tertiary.default)"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import numeral from 'numeral';
import { mapState } from 'vuex';
import GaugeChart from '../charts/GaugeChart.vue';

export default {
  name: 'ProductWidget',
  components: { GaugeChart },
  props: { widgetData: { type: Object, required: true } },
  computed: {
    ...mapState('indoramaMachineDashboard', [
      'label',
      'productionstatus',
      'nextplandata',
    ]),
    productData() {
      if (this.widgetData.widgetName === 'PRODUCTION STATUS - Shift') {
        const data = this.productionstatus;
        if (!data) return null;
        console.log('Production Status Data:', data);
        return {
          ...data,
          actualvsplan: `${numeral(data.planWiseActual || 0).format('0,0')}/${
            numeral(data.targetquantity || 0).format('0,0')}`,
          actualvstarget: `${numeral(data.actualquantity || 0).format('0,0')}/${
            numeral(data.stdproduction || 0).format('0,0')}`,
          eff: Math.round(
            data.productionefficiency !== undefined
              ? data.productionefficiency
              : ((data.actualquantity || 0) / (data.stdproduction || 1)) * 100,
          ) || 0,
        };
      }
      return this.nextplandata;
    },
    product() {
      return this.productData
        ? this.productData[this.widgetData.colsToDisplay.production]
        : '';
    },
    secondaries() {
      const key = this.widgetData.widgetName === 'PRODUCTION STATUS - Shift'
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
    statusColor() {
      return this.productData?.machinestatus === 'DOWN' ? 'error' : 'primary';
    },
    cardTitleClass() {
      return `${this.statusColor} font-weight-bold pw-title`;
    },
  },
  methods: {
    formatNumber(value) {
      return typeof value === 'string' ? value : numeral(value).format('0,0');
    },
    getProductValue(name, defaultValue) {
      return this.productData && this.productData[name] !== undefined
        ? this.productData[name]
        : defaultValue;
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
  padding: 6px 12px !important;
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  font-size: 14px !important;
}

.pw-title-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  font-weight: 700;
}

.pw-title-sub {
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  margin-left: 8px;
  flex-shrink: 0;
  opacity: 0.9;
}

.product-widget-card .pw-body {
  flex: 1 1 0;
  padding: 10px 14px !important;
  display: flex !important;
  align-items: center;
  overflow: hidden;
  min-height: 0;
  gap: 10px;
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

.pw-metric-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
}

.pw-metric-value-sm {
  color: var(--sw-text);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
