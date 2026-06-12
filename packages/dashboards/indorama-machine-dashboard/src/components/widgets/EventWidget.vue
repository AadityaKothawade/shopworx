<template>
  <v-card
    flat
    class="accent white--text"
    style="height:100%;border-radius: 10px;"
  >
    <v-card-title :class="titleClass">
      <span>{{ widgetData.widgetName }}</span>
    </v-card-title>
    <v-card-text class="event-body">
      <div class="mb-1">
        <div class="timeline-row">
          <div
            v-for="bar in plannedEvent"
            :key="`${bar.pStart}-${bar.partname}`"
            class="segment"
            :style="segmentStyle(bar.duration, max, bar.color)"
          >
            {{ bar.partname }}
          </div>
        </div>
      </div>
      <div class="mb-1">
        <div class="timeline-row">
          <div
            v-for="bar in eventData"
            :key="`${bar.start}-${bar.reason}`"
            class="segment"
            :style="segmentStyle(
              bar.duration, max, config.dashboard.departmentcolors[bar.reason]
            )"
          />
        </div>
      </div>
      <div v-if="dayStart" class="timeline-scale mb-1">
        <span v-for="hour in 24" :key="hour">
          {{ (+dayStart.split(':')[0] + (hour - 1)) % 24 }}:{{ dayStart.split(':')[1] }}
        </span>
      </div>
      <div class="chips-row">
        <span
          v-for="(value, key) in config.dashboard.departmentcolors"
          :key="key"
          class="event-chip mr-1 mb-1"
          :style="chipStyle(value)"
        >
          {{ key }}: {{ getDuration(key) }} Hrs
        </span>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'EventWidget',
  props: { widgetData: { type: Object, required: true } },
  data: () => ({ max: 86400000 }),
  computed: {
    ...mapState('indoramaMachineDashboard/dashboard', [
      'eventData',
      'config',
      'plannedEvent',
      'dayStart',
    ]),
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
  },
  methods: {
    segmentStyle(duration, total, color) {
      return {
        width: `${(duration / total) * 100}%`,
        backgroundColor: color || '#334',
      };
    },
    chipStyle(bgColor) {
      return {
        backgroundColor: bgColor,
        color: this.contrastColor(bgColor),
        border: `1px solid ${this.contrastColor(bgColor) === '#000' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.15)'}`,
      };
    },
    // Returns black or white depending on bg luminance
    contrastColor(hex) {
      const c = hex.replace('#', '');
      const r = parseInt(c.substring(0, 2), 16);
      const g = parseInt(c.substring(2, 4), 16);
      const b = parseInt(c.substring(4, 6), 16);
      // Perceived luminance formula
      const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      return luminance > 0.55 ? '#000000' : '#ffffff';
    },
    getDuration(reason) {
      const duration = (this.eventData || [])
        .filter((item) => item.reason === reason)
        .reduce((sum, item) => sum + item.duration, 0);
      return (duration / 3600000).toFixed(2);
    },
  },
};
</script>

<style scoped>
.event-body {
  padding: 6px 8px !important;
  height: calc(100% - 40px);
  box-sizing: border-box;
  overflow: hidden;
}

.timeline-row {
  display: flex;
  width: 100%;
  height: 22px;
  overflow: hidden;
  border-radius: 4px;
}

.segment {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.timeline-scale {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  font-size: 9px;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.5);
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  gap: 2px;
}

.event-chip {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  line-height: 18px;
}
</style>
