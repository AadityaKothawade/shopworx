<template>
  <div
    id="single-machine-dashboard"
    class="dashboard-root"
    :style="dashboardScaleStyle"
  >
    <portal to="dashboard-title">
      {{ title }}
    </portal>
    <portal to="dashboard-footer" v-if="isTV || isFullscreen">
      <span class="headline font-weight-medium">
        {{ now }} | {{ shiftLabel }}
      </span>
    </portal>

    <!-- Machine refresh loader overlay -->
    <div v-if="machineRefreshing" class="dashboard-refresh-overlay">
      <v-progress-circular
        indeterminate
        color="var(--sw-green)"
        :size="56"
        :width="5"
      />
      <span class="body-2 mt-3" style="color:var(--sw-text);">Loading machine data...</span>
    </div>

    <!-- No machine selected placeholder -->
    <div v-else-if="!machineName" class="dashboard-no-machine">
      <v-icon size="64" color="var(--sw-muted)">mdi-monitor-dashboard</v-icon>
      <div class="title font-weight-medium mt-4" style="color:var(--sw-muted);">
        No machine selected
      </div>
      <div class="body-2 mt-2" style="color:var(--sw-muted);opacity:0.7;">
        Select a machine from the configuration panel to view the dashboard
      </div>
    </div>

    <!-- Main grid: fills remaining height -->
    <div v-else class="dashboard-grid-area">
      <app-layout>
        <template #default="{ widget }">
          <component
            :is="`${widget.widgetType}-widget`"
            :widgetData="widget"
          />
        </template>
      </app-layout>
    </div>

    <div
      v-if="isTV || isFullscreen"
      class="dashboard-bottom-bar"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        :alt="altText"
        :height="scaledLogoSize"
        style="object-fit: contain;"
      />
      <span
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </span>
      <span
        v-if="displayMachineName"
        class="dashboard-bottom-bar__machine"
        :title="displayMachineName"
      >
        {{ displayMachineName }}
      </span>
      <div class="dashboard-bottom-bar__spacer"></div>
      <portal-target name="dashboard-footer"></portal-target>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import AppLayout from '../components/core/AppLayout.vue';
import MachineWidget from '../components/widgets/MachineWidget.vue';
import LinechartWidget from '../components/widgets/LinechartWidget.vue';
import BarchartWidget from '../components/widgets/BarchartWidget.vue';
import ParetoWidget from '../components/widgets/ParetoWidget.vue';
import EventWidget from '../components/widgets/EventWidget.vue';
import ProductWidget from '../components/widgets/ProductWidget.vue';

export default {
  name: 'ShopfloorView',

  components: {
    AppLayout,
    MachineWidget,
    LinechartWidget,
    BarchartWidget,
    ParetoWidget,
    EventWidget,
    ProductWidget,
  },

  data() {
    return {
      dashboardRefreshInterval: null,
      scale: 1,
      ratio: 16 / 9,
    };
  },

  computed: {
    ...mapGetters('singleMachineDashboard', ['title']),
    ...mapGetters('helper', ['primaryLogo', 'isTV']),
    ...mapState('singleMachineDashboard', [
      'currentTime',
      'currentShift',
      'machineName',
      'summaryData',
      'machineRefreshing',
    ]),
    ...mapState('helper', ['isFullscreen']),

    now() {
      return this.currentTime ? formatDate(this.currentTime, 'MMM dd, yyyy hh:mm a') : '';
    },

    shiftLabel() {
      if (!this.currentShift) return '';
      return this.currentShift;
    },

    displayMachineName() {
      return this.summaryData?.machinename || this.machineName || '';
    },

    logoName() {
      const name = this.primaryLogo?.name || 'shopworx';
      const variant = this.$vuetify.theme.dark ? 'dark' : 'light';
      return `${name}-${variant}`;
    },

    logoSize() {
      return this.primaryLogo?.size || 52;
    },

    scaledLogoSize() {
      return Math.max(28, Math.round(this.logoSize * this.scale));
    },

    altText() {
      return `${this.primaryLogo?.name || 'shopworx'} logo`;
    },

    dashboardScaleStyle() {
      const textScale = Math.max(0.8, this.scale);
      const isLargeDashboard = this.scale >= 0.7;
      const labelSize = isLargeDashboard ? 16 : 10;
      const valueSize = isLargeDashboard ? 24 : 16;
      const eventChipLabelSize = isLargeDashboard ? 13 : 10;
      const eventChipDurationSize = isLargeDashboard ? 24 : 13;

      return {
        '--dashboard-scale': this.scale,
        '--dashboard-title-size': `${22 * this.scale}px`,
        '--dashboard-label-size': `${labelSize * textScale}px`,
        '--dashboard-value-size': `${valueSize * textScale}px`,
        '--dashboard-root-padding': `${8 * this.scale}px`,
        '--dashboard-body-padding': `${8 * this.scale}px ${14 * this.scale}px`,
        '--dashboard-title-padding': `${4 * this.scale}px ${14 * this.scale}px`,
        '--dashboard-title-left-padding': `${14 * this.scale}px`,
        '--dashboard-title-height': `${40 * this.scale}px`,
        '--dashboard-widget-gap': `${10 * this.scale}px`,
        '--dashboard-metrics-gap': `${10 * this.scale}px`,
        '--dashboard-footer-height': `${56 * this.scale}px`,
        '--dashboard-footer-padding': `0 ${24 * this.scale}px`,
        '--dashboard-footer-gap': `${8 * this.scale}px`,
        '--dashboard-footer-machine-margin': `${12 * this.scale}px`,
        '--dashboard-footer-machine-padding': `${12 * this.scale}px`,
        '--dashboard-footer-title-size': `${24 * this.scale}px`,
        '--dashboard-footer-machine-size': `${16 * this.scale}px`,
        '--dashboard-chart-label-size': `${13 * this.scale}px`,
        '--dashboard-event-chip-label-size': `${eventChipLabelSize * textScale}px`,
        '--dashboard-event-chip-duration-size': `${eventChipDurationSize * textScale}px`,
      };
    },
  },

  watch: {
    isFullscreen() {
      this.onResize();
    },
  },

  mounted() {
    this.onResize();
    window.addEventListener('resize', this.onResize);
    this.dashboardRefreshInterval = setInterval(async () => {
      const reloadedForShiftChange = await this.CHECK_SHIFT_CHANGE_AND_RELOAD();

      if (reloadedForShiftChange) {
        return;
      }

      await this.GET_MACHINE_STATUS();
      await this.GET_PRODUCTIONSTATUS_DATA();
    }, 60000);
  },

  beforeDestroy() {
    clearInterval(this.dashboardRefreshInterval);
    window.removeEventListener('resize', this.onResize);
  },

  methods: {
    ...mapActions('singleMachineDashboard', [
      'CHECK_SHIFT_CHANGE_AND_RELOAD',
      'GET_MACHINE_STATUS',
      'GET_PRODUCTIONSTATUS_DATA',
    ]),
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;
      const widthScale = winWidth / 1920;
      const heightScale = (winHeight - (this.isTV || this.isFullscreen ? 0 : 64))
        / (1920 / this.ratio);

      this.scale = Math.min(1, Math.max(0.68, Math.min(widthScale, heightScale)));
    },
  },
};
</script>

<style>
/* ── Dark theme (default) ─────────────────────────────────── */
#single-machine-dashboard {
  --sw-bg:      #0D1B2A;
  --sw-surface: #0F2236;
  --sw-header:  #1A2E50;
  --sw-toolbar: #122040;
  --sw-green:   #00A651;
  --sw-navy:    #2B3990;
  --sw-border:  rgba(0, 166, 81, 0.18);
  --sw-text:    #FFFFFF;
  --sw-muted:   rgba(255, 255, 255, 0.55);
  --sw-shadow:  rgba(0, 0, 0, 0.4);
  --sw-chart-sub-text: rgba(255, 255, 255, 0.65);
  --sw-empty-segment: rgba(255, 255, 255, 0.14);
  background-color: var(--sw-bg) !important;
}

/* ── Light theme ──────────────────────────────────────────── */
.theme--light #single-machine-dashboard {
  --sw-bg:      #F0F4F8;
  --sw-surface: #FFFFFF;
  --sw-header:  #E2EAF4;
  --sw-toolbar: #EAF0F8;
  --sw-green:   #00A651;
  --sw-navy:    #2B3990;
  --sw-border:  rgba(0, 166, 81, 0.25);
  --sw-text:    #1A2E50;
  --sw-muted:   rgba(26, 46, 80, 0.55);
  --sw-shadow:  rgba(0, 0, 0, 0.1);
  --sw-chart-sub-text: rgba(26, 46, 80, 0.65);
  --sw-empty-segment: rgba(26, 46, 80, 0.12);
  background-color: var(--sw-bg) !important;
}

.dashboard-root {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: var(--dashboard-root-padding);
  box-sizing: border-box;
  overflow: hidden;
  background-color: var(--sw-bg);
  position: relative;
}

.dashboard-refresh-overlay {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: rgba(13, 27, 42, 0.75);
  backdrop-filter: blur(2px);
}

.theme--light .dashboard-refresh-overlay {
  background-color: rgba(240, 244, 248, 0.75);
}

.dashboard-no-machine {
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px;
  color: var(--sw-muted);
}

.dashboard-grid-area {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

#single-machine-dashboard .accent {
  background-color: var(--sw-surface) !important;
  border-color: var(--sw-border) !important;
}

#single-machine-dashboard .secondary {
  background-color: var(--sw-toolbar) !important;
}

#single-machine-dashboard .primary {
  background-color: var(--sw-header) !important;
}

#single-machine-dashboard .success {
  background-color: #006B31 !important;
}

#single-machine-dashboard .error {
  background-color: #8B1A1A !important;
}

#single-machine-dashboard .info {
  background-color: #1A3A6B !important;
}

#single-machine-dashboard .warning {
  background-color: #7A4D00 !important;
}

#single-machine-dashboard .v-card {
  border: 1px solid var(--sw-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 3px 14px var(--sw-shadow) !important;
  background-color: var(--sw-surface) !important;
}

#single-machine-dashboard .v-card__title {
  background-color: var(--sw-header) !important;
  border-bottom: 2px solid var(--sw-green) !important;
  color: var(--sw-text) !important;
  font-size: var(--dashboard-title-size) !important;
  line-height: 1.15 !important;
  letter-spacing: 0.5px;
  position: relative;
  min-height: var(--dashboard-title-height) !important;
  padding: var(--dashboard-title-padding) !important;
  padding-left: var(--dashboard-title-left-padding) !important;
}

#single-machine-dashboard .product-widget-card .v-card__title {
  flex-wrap: nowrap !important;
  overflow: hidden;
  word-break: normal !important;
}
#single-machine-dashboard .v-card__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 20%;
  height: 60%;
  width: 3px;
  background-color: var(--sw-green);
  border-radius: 0 2px 2px 0;
}

/* card text/body inherits text color */
#single-machine-dashboard .v-card__text {
  color: var(--sw-text) !important;
}

#single-machine-dashboard .v-window,
#single-machine-dashboard .v-window__container,
#single-machine-dashboard .v-window-item {
  background: transparent !important;
}

#single-machine-dashboard .vue-grid-item {
  background: transparent !important;
}

.tw-card,
.sw-card {
  background-color: var(--sw-toolbar) !important;
  border: 1px solid var(--sw-border) !important;
}

#single-machine-dashboard .v-select__selection,
#single-machine-dashboard .v-label,
#single-machine-dashboard .v-input__slot input {
  color: var(--sw-text) !important;
}

#single-machine-dashboard .v-icon {
  color: var(--sw-muted) !important;
}

#single-machine-dashboard .highcharts-background {
  fill: var(--sw-surface) !important;
}

/* Highcharts text colors for light mode */
#single-machine-dashboard .highcharts-axis-labels text,
#single-machine-dashboard .highcharts-axis-title,
#single-machine-dashboard .highcharts-legend-item text,
#single-machine-dashboard .highcharts-title,
#single-machine-dashboard .highcharts-subtitle {
  fill: var(--sw-text) !important;
  color: var(--sw-text) !important;
}

#single-machine-dashboard .highcharts-grid-line {
  display: none !important;
}

.mw-metric-label,
.mw-gauge-label,
.sw-label,
.tw-date {
  color: var(--sw-muted) !important;
}

/* metric values follow text color */
.mw-metric-value,
.sw-value {
  color: var(--sw-text) !important;
}
/* Bottom bar */
.dashboard-bottom-bar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: var(--dashboard-footer-padding);
  height: var(--dashboard-footer-height);
  gap: var(--dashboard-footer-gap);
  overflow: hidden;
  margin: 0 -8px -8px -8px;
  background-color: var(--sw-header);
  border-top: 1px solid var(--sw-border);
  color: var(--sw-text);
}

.dashboard-bottom-bar__spacer {
  flex: 1 1 auto;
}

.dashboard-bottom-bar__machine {
  min-width: 0;
  max-width: 18%;
  margin-left: var(--dashboard-footer-machine-margin);
  padding-left: var(--dashboard-footer-machine-padding);
  border-left: 1px solid var(--sw-border);
  color: var(--sw-text);
  font-size: var(--dashboard-footer-machine-size);
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Shared chart-widget styles */
.chart-widget-card {
  display: flex;
  flex-direction: column;
}

.chart-widget-title {
  flex: 0 0 auto;
  padding: var(--dashboard-title-padding) !important;
  min-height: 0 !important;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;
  overflow: hidden;
}

.chart-title-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1 1 auto;
  min-width: 0;
  letter-spacing: 0.4px;
  color: var(--sw-text);
}

.chart-title-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 0 0 auto;
  color: var(--sw-chart-sub-text);
}

.chart-widget-body {
  flex: 1 1 0;
  padding: 0 !important;
  overflow: hidden;
  min-height: 0;
}

#single-machine-dashboard .product-widget-card .pw-body,
#single-machine-dashboard .machine-widget-card .mw-body {
  padding: var(--dashboard-body-padding) !important;
}

#single-machine-dashboard .product-widget-card .pw-title,
#single-machine-dashboard .machine-widget-card .mw-title {
  min-height: var(--dashboard-title-height) !important;
}

#single-machine-dashboard .mw-metric-label,
#single-machine-dashboard .mw-gauge-label,
#single-machine-dashboard .sw-label,
#single-machine-dashboard .tw-date {
  font-size: var(--dashboard-label-size) !important;
  line-height: 1.15 !important;
}

#single-machine-dashboard .mw-metric-value,
#single-machine-dashboard .pw-product-name,
#single-machine-dashboard .pw-metric-value-sm,
#single-machine-dashboard .mw-machine-name {
  font-size: var(--dashboard-value-size) !important;
  line-height: 1.15 !important;
}

#single-machine-dashboard .pw-metrics-row,
#single-machine-dashboard .mw-metrics-row {
  gap: var(--dashboard-widget-gap);
}

#single-machine-dashboard .pw-metrics,
#single-machine-dashboard .mw-metrics {
  gap: var(--dashboard-metrics-gap);
}

#single-machine-dashboard .dashboard-bottom-bar .headline {
  font-size: var(--dashboard-footer-title-size) !important;
  line-height: 1.15 !important;
}

#single-machine-dashboard .highcharts-axis-labels text,
#single-machine-dashboard .highcharts-data-label text,
#single-machine-dashboard .highcharts-axis-title {
  font-size: var(--dashboard-chart-label-size) !important;
}
</style>
