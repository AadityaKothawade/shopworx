<template>
  <v-card v-if="machineDetails" flat class="accent machine-widget-card"
  style="height:100%;border-radius:10px;">
    <v-card-title :class="cardTitleClass" class="mw-title">
      <span class="mw-title-name">{{ widgetData.widgetName }}</span>
      <span class="mw-title-status">{{ machineStatus }}</span>
    </v-card-title>

    <v-card-text class="mw-body">
      <!-- Machine name -->
      <div v-if="displayMachineName" class="mw-machine-block">
        <div class="mw-metric-label caption">{{ machineLabel }}</div>
        <div class="mw-machine-name text-h6 font-weight-medium">{{ displayMachineName }}</div>
      </div>

      <div class="mw-metrics-row">
        <div class="mw-metrics">
          <div v-for="(secondary, i) in secondaries" :key="i" class="mw-metric-item">
            <div class="mw-metric-label caption">{{ secondary.label || '' }}</div>
            <div class="mw-metric-value title font-weight-medium">
              {{ `${machineDetails[secondary.name] ?? secondary.default}%` }}
            </div>
          </div>
        </div>

        <div class="mw-gauge">
          <div v-if="tertiary" class="mw-gauge-label caption">{{ tertiary.label }}</div>
          <gauge-chart
            v-if="tertiary"
            :actual="machineDetails[tertiary.name] ?? tertiary.default"
          />
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import GaugeChart from '../charts/GaugeChart.vue';

export default {
  name: 'MachineWidget',

  components: {
    GaugeChart,
  },

  props: {
    widgetData: {
      type: Object,
      required: true,
    },
  },

  computed: {
    ...mapState('singleMachineDashboard', [
      'label',
      'machineName',
      'summaryData',
    ]),

    machineDetails() {
      return this.summaryData || (this.machineName ? { machinename: this.machineName } : null);
    },

    displayMachineName() {
      return this.machineDetails?.machinename || this.machineName || '';
    },

    machineStatus() {
      return this.machineDetails
        ? this.machineDetails[this.widgetData.colsToDisplay.up.machinestatus]
        : '';
    },

    /**
     * Reads color code from API/summaryData.
     * Supports multiple possible field names.
     */
    statusColorCode() {
      return (
        this.machineDetails?.colorcode
        || this.machineDetails?.colorCode
        || this.machineDetails?.statuscolor
        || this.machineDetails?.statusColor
        || this.machineDetails?.machinecolor
        || this.machineDetails?.machineColor
        || ''
      );
    },

    /**
     * Final title background color.
     * Priority:
     * 1. Color code from API
     * 2. Fallback based on machine status
     */
    titleBackgroundColor() {
      const status = `${this.machineStatus || ''}`.trim().toUpperCase();

      if (status === 'UP' || status === 'RUNNING') return '#006B31';
      if (status === 'DOWN' || status === 'BREAKDOWN') return '#8B1A1A';
      if (status === 'NO PLAN' || status === 'NOPLAN') return '#1A3A6B';
      if (status === 'MOULD CHANGE' || status === 'MOLD CHANGE') return '#7A4D00';

      return '#1A2E50';
    },

    cardTitleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      const status = `${this.machineStatus || ''}`.trim().toUpperCase();
      const base = `py-1 ${size} font-weight-medium mw-title`;

      if (status === 'UP' || status === 'RUNNING') return `${base} mw-title--up`;
      if (status === 'DOWN' || status === 'BREAKDOWN') return `${base} mw-title--down`;
      if (status === 'NO PLAN' || status === 'NOPLAN') return `${base} mw-title--noplan`;
      if (status === 'MOULD CHANGE' || status === 'MOLD CHANGE') return `${base} mw-title--mould-change`;

      return `${base} mw-title--default`;
    },

    machineLabel() {
      return this.label?.MACHINEOEE?.machinename || 'MACHINE';
    },

    secondaries() {
      const labels = this.label?.MACHINEOEE?.secondary || [];

      return (this.widgetData?.colsToDisplay?.up?.secondary || []).map((item, index) => ({
        ...item,
        label: labels[index] || item.name,
      }));
    },

    tertiary() {
      const { tertiary } = this.widgetData?.colsToDisplay?.up || {};

      return tertiary
        ? {
          ...tertiary,
          label: this.label?.MACHINEOEE?.oee || 'OEE',
        }
        : null;
    },
  },
};
</script>

<style>
/* ── Machine Widget ── */
.machine-widget-card {
  display: flex;
  flex-direction: column;
}

.machine-widget-card .mw-title {
  flex: 0 0 auto;
  padding: 6px 12px !important;
  display: flex !important;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  color: #FFFFFF !important;
  flex-wrap: nowrap !important;
  word-break: normal !important;
}

.mw-title-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: 0.3px;
  flex: 1 1 0;
  min-width: 0;
}

.mw-title-status {
  white-space: nowrap;
  margin-left: 8px;
  flex-shrink: 0;
}

.machine-widget-card .mw-body {
  flex: 1 1 0;
  padding: 8px 14px !important;
  display: flex !important;
  flex-direction: column;
  overflow: hidden;
  min-height: 0;
  gap: 4px;
}

.mw-machine-block {
  flex-shrink: 0;
  overflow: hidden;
}

.mw-machine-name {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--sw-text);
}

.mw-metrics-row {
  flex: 1 1 0;
  min-height: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  overflow: hidden;
}

.mw-metrics {
  flex: 0 0 48%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  overflow: hidden;
}

.mw-metric-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.mw-metric-label {
  color: var(--sw-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mw-metric-value {
  color: var(--sw-text);
  line-height: 1.2;
  white-space: nowrap;
}

/* Right: gauge */
.mw-gauge {
  flex: 1 1 auto;
  align-self: stretch;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  gap: 4px;
}

.mw-gauge-label {
  flex: 0 0 auto;
  color: var(--sw-muted);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  text-align: center;
  line-height: 1.15;
}

#single-machine-dashboard .machine-widget-card .mw-title--up {
  background-color: #006B31 !important;
  color: white !important;
}

#single-machine-dashboard .machine-widget-card .mw-title--down {
  background-color: #bf0025 !important;
  color:white !important;
}

#single-machine-dashboard .machine-widget-card .mw-title--noplan {
  background-color: #c5c5c5 !important;
  color: rgb(27, 27, 27) !important;
}

#single-machine-dashboard .machine-widget-card .mw-title--mould-change {
  background-color: #bf0025 !important;
  color: white !important;
}

#single-machine-dashboard .machine-widget-card .mw-title--default {
  background-color: #1A2E50 !important;
  color: white !important;
}
</style>
