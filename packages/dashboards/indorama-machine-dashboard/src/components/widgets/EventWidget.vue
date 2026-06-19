<template>
  <v-card
    flat
    class="accent"
    style="height:100%;border-radius:10px;display:flex;flex-direction:column;"
  >
    <v-card-title :class="titleClass">
      <span>{{ widgetData.widgetName }}</span>
    </v-card-title>
    <v-card-text class="event-body">
      <div v-if="planPartItems.length" class="event-plan-strip">
        <div
          v-for="item in planPartItems"
          :key="item.type"
          class="event-plan-item"
        >
          <span class="event-plan-label">{{ item.label }}</span>
          <span class="event-plan-name" :title="item.partname">
            {{ item.partname }}
          </span>
        </div>
      </div>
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
      <div class="timeline-row">
        <div
          v-for="bar in eventData"
          :key="`${bar.start}-${bar.reason}`"
          class="segment"
          :style="segmentStyle(bar.duration, max, bar.color)"
        />
      </div>
      <div v-if="dayStart" class="timeline-scale">
        <span v-for="hour in 24" :key="hour">
          {{ (+dayStart.split(':')[0] + (hour - 1)) % 24 }}:{{ dayStart.split(':')[1] }}
        </span>
      </div>
      <div class="chips-row">
        <span
          v-for="(value, key) in config.dashboard.departmentcolors"
          :key="key"
          class="event-chip"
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
    ...mapState('indoramaMachineDashboard', [
      'config',
      'dayStart',
      'currentDate',
      'currentTime',
      'todayDowntimeData',
      'inProgressData',
      'nextplandata',
    ]),
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
    shiftStartTimestamp() {
      if (!this.currentDate || !this.dayStart) {
        return null;
      }

      const [hours = '0', minutes = '0', seconds = '0'] = this.dayStart.split(':');
      const year = Math.floor(this.currentDate / 10000);
      const month = Math.floor((this.currentDate % 10000) / 100) - 1;
      const day = this.currentDate % 100;

      return new Date(
        year,
        month,
        day,
        Number(hours),
        Number(minutes),
        Number(seconds),
        0,
      ).getTime();
    },
    currentPartName() {
      return this.getPlanPartName(this.inProgressData);
    },
    nextPlanPartName() {
      return this.getPlanPartName(this.nextplandata);
    },
    planPartItems() {
      const items = [];

      if (this.currentPartName) {
        items.push({
          type: 'current',
          label: 'Current',
          partname: this.currentPartName,
        });
      }

      if (this.nextPlanPartName) {
        items.push({
          type: 'next',
          label: 'Next',
          partname: this.nextPlanPartName,
        });
      }

      return items;
    },
    plannedEvent() {
      if (!this.shiftStartTimestamp) {
        return [];
      }

      const partname = this.currentPartName || this.nextPlanPartName || '-';
      const end = this.currentTime || Date.now();

      return [{
        partname,
        pStart: this.shiftStartTimestamp,
        pEnd: end,
        duration: Math.max(0, end - this.shiftStartTimestamp),
        color: '#038F33',
      }];
    },
    eventData() {
      if (!this.shiftStartTimestamp) {
        return [];
      }

      const now = this.currentTime || Date.now();
      const reasonColors = (this.config && this.config.dashboard
        && this.config.dashboard.departmentcolors) || {};
      const recordsByStart = (this.todayDowntimeData || []).reduce((allRecords, item) => {
        const start = Number(
          item.actualdowntimestart || item.downtimestart || item.starttimestamp || 0,
        );

        const end = Number(item.downtimeend || now);
        if (!start || !end) {
          return allRecords;
        }

        const reason = item.reasonname || item.reason || item.downreason || 'Down';
        const existing = allRecords[start];
        const normalizedRecord = {
          start,
          end,
          reason,
          status: item.status,
        };

        if (!existing || end > existing.end || item.status === 'complete') {
          return {
            ...allRecords,
            [start]: normalizedRecord,
          };
        }

        return allRecords;
      }, {});

      const records = Object.values(recordsByStart)
        .sort((left, right) => left.start - right.start);

      const segments = [];
      let cursor = this.shiftStartTimestamp;

      records.forEach((record) => {
        const downtimeStart = Math.max(record.start, this.shiftStartTimestamp);
        const downtimeEnd = Math.min(record.end || now, now);

        if (downtimeEnd <= cursor) {
          return;
        }

        if (downtimeStart > cursor) {
          segments.push({
            start: cursor,
            end: downtimeStart,
            reason: 'Running',
            duration: downtimeStart - cursor,
            color: reasonColors.Running || '#038F33',
          });
        }

        if (downtimeEnd > downtimeStart) {
          segments.push({
            start: downtimeStart,
            end: downtimeEnd,
            reason: record.reason,
            duration: downtimeEnd - downtimeStart,
            color: reasonColors[record.reason] || reasonColors.Down || '#C62828',
          });
        }

        cursor = Math.max(cursor, downtimeEnd);
      });

      if (cursor < now) {
        segments.push({
          start: cursor,
          end: now,
          reason: 'Running',
          duration: now - cursor,
          color: reasonColors.Running || '#038F33',
        });
      }

      return segments;
    },
  },
  methods: {
    getPlanPartName(plan) {
      return `${plan?.partname || plan?.partName || plan?.part_name || ''}`.trim();
    },
    segmentStyle(duration, total, color) {
      if (!total) {
        return {
          width: '0%',
          backgroundColor: color || '#334',
        };
      }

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
  padding: 4px 8px !important;
  flex: 1 1 0;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  gap: 2px;
}

.event-plan-strip {
  display: flex;
  gap: 4px;
  overflow: hidden;
  flex-shrink: 0;
}

.event-plan-item {
  min-width: 0;
  flex: 1 1 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 1px 6px;
  border-radius: 4px;
  background-color: rgba(255, 255, 255, 0.08);
}

.event-plan-label {
  flex: 0 0 auto;
  color: var(--sw-muted);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.event-plan-name {
  min-width: 0;
  overflow: hidden;
  color: var(--sw-text);
  font-size: 11px;
  font-weight: 700;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.timeline-row {
  display: flex;
  width: 100%;
  height: 20px;
  overflow: hidden;
  border-radius: 4px;
  flex-shrink: 0;
}

.segment {
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.timeline-scale {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  overflow: hidden;
  color: var(--sw-muted);
  font-size: 9px;
  flex-shrink: 0;
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  gap: 2px;
  flex-shrink: 0;
}

.event-chip {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 0 4px;
  border-radius: 3px;
  white-space: nowrap;
  font-size: 9px;
  line-height: 15px;
}
</style>
