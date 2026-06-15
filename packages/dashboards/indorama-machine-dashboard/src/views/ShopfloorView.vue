<template>
  <div id="indorama-machine-dashboard" class="dashboard-root">
    <portal to="dashboard-title">
      {{ title }}
    </portal>
    <portal to="dashboard-footer" v-if="isTV || isFullscreen">
      <span class="headline font-weight-medium">
        {{ now }} | {{ shiftLabel }}
      </span>
    </portal>

    <!-- Main grid: fills remaining height -->
    <div class="dashboard-grid-area">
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
      :style="{
        backgroundColor: $vuetify.theme.dark ? '#121212' : '#f5f5f5'
      }"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        :alt="altText"
        :height="logoSize"
        style="object-fit: contain;"
      />
      <span
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </span>
      <div class="dashboard-bottom-bar__spacer"></div>
      <portal-target name="dashboard-footer"></portal-target>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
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
  computed: {
    ...mapGetters('indoramaMachineDashboard/dashboard', ['title']),
    ...mapGetters('helper', ['primaryLogo', 'isTV']),
    ...mapState('indoramaMachineDashboard/dashboard', ['serverTime', 'currentShift']),
    ...mapState('helper', ['isFullscreen']),
    now() {
      return this.serverTime ? formatDate(this.serverTime, 'MMM dd, yyyy hh:mm a') : '';
    },
    shiftLabel() {
      if (!this.currentShift) return '';
      if (typeof this.currentShift === 'string') return this.currentShift;
      return this.currentShift.shiftdescription || this.currentShift.shiftName || '';
    },
    logoName() {
      return this.primaryLogo?.name
        ? `${this.primaryLogo.name}-light`
        : 'shopworx-light';
    },
    logoSize() {
      return this.primaryLogo?.size || 52;
    },
    altText() {
      return `${this.primaryLogo?.name || 'shopworx'} logo`;
    },
  },
};
</script>

<style>
/* ShopWorx machine dashboard theme */
#indorama-machine-dashboard {
  --sw-bg: #0D1B2A;
  --sw-surface: #0F2236;
  --sw-header: #1A2E50;
  --sw-toolbar: #122040;
  --sw-green: #00A651;
  --sw-navy: #2B3990;
  --sw-border: rgba(0, 166, 81, 0.18);
  --sw-text: #FFFFFF;
  --sw-muted: rgba(255, 255, 255, 0.55);
  background-color: var(--sw-bg) !important;
}

.dashboard-root {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 8px;
  box-sizing: border-box;
  overflow: hidden;
  background-color: var(--sw-bg);
}

.dashboard-grid-area {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

#indorama-machine-dashboard .accent {
  background-color: var(--sw-surface) !important;
  border-color: var(--sw-border) !important;
}

#indorama-machine-dashboard .secondary {
  background-color: var(--sw-toolbar) !important;
}

#indorama-machine-dashboard .primary {
  background-color: var(--sw-header) !important;
}

#indorama-machine-dashboard .success {
  background-color: #006B31 !important;
}

#indorama-machine-dashboard .error {
  background-color: #8B1A1A !important;
}

#indorama-machine-dashboard .info {
  background-color: #1A3A6B !important;
}

#indorama-machine-dashboard .warning {
  background-color: #7A4D00 !important;
}

#indorama-machine-dashboard .v-card {
  border: 1px solid var(--sw-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.4) !important;
  background-color: var(--sw-surface);
}

#indorama-machine-dashboard .v-card__title {
  background-color: var(--sw-header) !important;
  border-bottom: 2px solid var(--sw-green) !important;
  color: var(--sw-text) !important;
  letter-spacing: 0.5px;
  position: relative;
  padding-left: 14px !important;
}

#indorama-machine-dashboard .v-card__title::before {
  content: '';
  position: absolute;
  left: 0;
  top: 20%;
  height: 60%;
  width: 3px;
  background-color: var(--sw-green);
  border-radius: 0 2px 2px 0;
}

#indorama-machine-dashboard .v-window,
#indorama-machine-dashboard .v-window__container,
#indorama-machine-dashboard .v-window-item {
  background: transparent !important;
}

#indorama-machine-dashboard .vue-grid-item {
  background: transparent !important;
}

.tw-card,
.sw-card {
  background-color: var(--sw-toolbar) !important;
  border: 1px solid var(--sw-border) !important;
}

#indorama-machine-dashboard .v-select__selection,
#indorama-machine-dashboard .v-label,
#indorama-machine-dashboard .v-input__slot input {
  color: var(--sw-text) !important;
}

#indorama-machine-dashboard .v-icon {
  color: var(--sw-muted) !important;
}

#indorama-machine-dashboard .highcharts-background {
  fill: var(--sw-surface) !important;
}

.mw-metric-label,
.mw-gauge-label,
.sw-label,
.tw-date {
  color: var(--sw-muted) !important;
}

/* Bottom bar */
.dashboard-bottom-bar {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  padding: 0 24px;
  height: 56px;
  gap: 8px;
  overflow: hidden;
  margin: 0 -8px -8px -8px;
}

.dashboard-bottom-bar__spacer {
  flex: 1 1 auto;
}

/* Shared chart-widget styles */
.chart-widget-card {
  display: flex;
  flex-direction: column;
}

.chart-widget-title {
  flex: 0 0 auto;
  padding: 4px 14px 4px 14px !important;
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
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.4px;
}

.chart-title-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 0 0 auto;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.65);
}

.chart-widget-body {
  flex: 1 1 0;
  padding: 0 !important;
  overflow: hidden;
  min-height: 0;
}
</style>
