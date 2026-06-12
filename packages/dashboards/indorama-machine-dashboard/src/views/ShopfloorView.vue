<template>
  <div id="indorama-machine-dashboard" class="dashboard-root">
    <portal to="dashboard-title">
      {{ title }}
    </portal>

    <!-- Toolbar: fixed height, only shown when configured -->
    <div v-if="toolbarPosition === 'top'" ref="toolbar" class="dashboard-toolbar">
      <app-toolbar />
    </div>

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
  </div>
</template>

<script>
import { mapGetters } from 'vuex';
import AppContainer from '../components/core/AppContainer.vue';
import AppLayout from '../components/core/AppLayout.vue';
import AppToolbar from '../components/core/AppToolbar.vue';
import MachineWidget from '../components/widgets/MachineWidget.vue';
import LinechartWidget from '../components/widgets/LinechartWidget.vue';
import BarchartWidget from '../components/widgets/BarchartWidget.vue';
import ParetoWidget from '../components/widgets/ParetoWidget.vue';
import EventWidget from '../components/widgets/EventWidget.vue';
import ProductWidget from '../components/widgets/ProductWidget.vue';
import SelectionWidget from '../components/widgets/SelectionWidget.vue';
import TimeWidget from '../components/widgets/TimeWidget.vue';

export default {
  name: 'ShopfloorView',
  components: {
    AppContainer,
    AppLayout,
    AppToolbar,
    MachineWidget,
    LinechartWidget,
    BarchartWidget,
    ParetoWidget,
    EventWidget,
    ProductWidget,
    SelectionWidget,
    TimeWidget,
  },
  computed: {
    ...mapGetters('indoramaMachineDashboard/dashboard', ['title', 'toolbarPosition']),
  },
};
</script>

<style>
/* ═══════════════════════════════════════════════════════
   ShopWorx Brand Theme — Machine Dashboard
   Brand Navy  : #2B3990
   Brand Green : #00A651
   ═══════════════════════════════════════════════════════ */

#indorama-machine-dashboard {
  --sw-bg:         #0D1B2A;
  --sw-surface:    #0F2236;
  --sw-header:     #1A2E50;
  --sw-toolbar:    #122040;
  --sw-green:      #00A651;
  --sw-navy:       #2B3990;
  --sw-border:     rgba(0, 166, 81, 0.18);
  --sw-text:       #FFFFFF;
  --sw-muted:      rgba(255, 255, 255, 0.55);
  background-color: var(--sw-bg) !important;
}

/* ── Root layout ── */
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

.dashboard-toolbar {
  flex: 0 0 auto;
  height: 64px;
  margin-bottom: 6px;
}

.dashboard-grid-area {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

/* ── Vuetify color class overrides (scoped to dashboard) ── */

/* Card body background */
#indorama-machine-dashboard .accent {
  background-color: var(--sw-surface) !important;
  border-color: var(--sw-border) !important;
}

/* Toolbar widget background */
#indorama-machine-dashboard .secondary {
  background-color: var(--sw-toolbar) !important;
}

/* Widget title bar */
#indorama-machine-dashboard .primary {
  background-color: var(--sw-header) !important;
}

/* Status colors */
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

/* ── Widget cards ── */
#indorama-machine-dashboard .v-card {
  border: 1px solid var(--sw-border) !important;
  border-radius: 10px !important;
  box-shadow: 0 3px 14px rgba(0, 0, 0, 0.4) !important;
  background-color: var(--sw-surface);
}

/* ── Widget title bars: green bottom border as accent ── */
#indorama-machine-dashboard .v-card__title {
  background-color: var(--sw-header) !important;
  border-bottom: 2px solid var(--sw-green) !important;
  color: var(--sw-text) !important;
  letter-spacing: 0.5px;
}

/* Green left-accent bar before every title */
#indorama-machine-dashboard .v-card__title {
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

/* ── Transparent backgrounds for grid containers ── */
#indorama-machine-dashboard .v-window,
#indorama-machine-dashboard .v-window__container,
#indorama-machine-dashboard .v-window-item {
  background: transparent !important;
}
#indorama-machine-dashboard .vue-grid-item {
  background: transparent !important;
}

/* ── Toolbar cards ── */
.tw-card,
.sw-card {
  background-color: var(--sw-toolbar) !important;
  border: 1px solid var(--sw-border) !important;
}

/* ── Select & icon colors ── */
#indorama-machine-dashboard .v-select__selection,
#indorama-machine-dashboard .v-label,
#indorama-machine-dashboard .v-input__slot input {
  color: var(--sw-text) !important;
}
#indorama-machine-dashboard .v-icon {
  color: var(--sw-muted) !important;
}

/* ── Highcharts chart background ── */
#indorama-machine-dashboard .highcharts-background {
  fill: var(--sw-surface) !important;
}

/* ── Metric label / value overrides ── */
.mw-metric-label,
.mw-gauge-label,
.sw-label,
.tw-date {
  color: var(--sw-muted) !important;
}

/* ═══════════════════════════════════════════════════════
   Shared chart-widget styles
   ═══════════════════════════════════════════════════════ */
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
