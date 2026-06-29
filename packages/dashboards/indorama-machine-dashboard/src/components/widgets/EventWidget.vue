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
      <div class="timeline-row">
        <div
          v-for="bar in renderPlannedEvent"
          :key="`${bar.pStart}-${bar.partname}`"
          class="segment"
          :class="{ 'segment--empty': bar.empty }"
          :style="segmentStyle(
            bar.duration,
            max,
            bar.empty ? emptySegmentColor : bar.color,
          )"
          :title="plannedSegmentTitle(bar)"
        >
          <span
            v-if="!bar.empty && hasReadableLabel(bar)"
            :title="plannedSegmentTitle(bar)"
          >
            {{ bar.partname }}
          </span>
        </div>
      </div>

      <div class="timeline-row timeline-row--absolute">
        <div
          v-for="(bar, index) in renderEventData"
          :key="`${bar.start}-${bar.end}-${bar.reason}-${index}`"
          class="segment segment--absolute"
          :class="{ 'segment--empty': bar.empty }"
          :style="timelineSegmentStyle(bar)"
          :title="segmentTitle(bar)"
        />
      </div>

      <div v-if="dayStart" class="timeline-scale">
        <span v-for="hour in 24" :key="hour">
          {{ (+dayStart.split(':')[0] + (hour - 1)) % 24 }}:{{ dayStart.split(':')[1] }}
        </span>
      </div>

      <div class="chips-row">
        <span
          v-for="reason in visibleEventReasons"
          :key="reason"
          class="event-chip"
          :style="chipStyle(reasonColor(reason))"
        >
          {{ reason }}: {{ getDuration(reason) }} Hrs
        </span>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

export default {
  name: 'EventWidget',

  props: {
    widgetData: {
      type: Object,
      required: true,
    },
  },

  data: () => ({
    max: 86400000,
    minRenderSegmentDuration: 60000,
  }),

  computed: {
    ...mapState('indoramaMachineDashboard', [
      'config',
      'dayStart',
      'currentDate',
      'currentTime',
      'machinedata',
      'summaryData',
      'nextplandata',
    ]),
    ...mapState('indoramaMachineDashboard/todayEvent', ['todayDowntimeData', 'plannedEvent']),
    ...mapGetters('indoramaMachineDashboard', ['businessDayStartTimestamp']),

    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },

    shiftEndTimestamp() {
      return this.shiftStartTimestamp ? this.shiftStartTimestamp + 86400000 : null;
    },

    machineStatus() {
      return `${this.machinedata?.machinestatus
        || this.summaryData?.machinestatus
        || ''}`.trim().toUpperCase();
    },

    eventData() {
      if (!this.shiftStartTimestamp) {
        return [];
      }

      const timelineStart = this.shiftStartTimestamp;
      const now = Number(this.currentTime) || Date.now();
      const timelineEnd = this.shiftEndTimestamp || now;
      const eventEnd = Math.min(Math.max(now, timelineStart), timelineEnd);

      const reasonColors = this.config?.dashboard?.departmentcolors || {};

      const records = (this.todayDowntimeData || [])
        .map((item) => {
          const start = Number(item.downtimestart || 0);
          const downtimeEnd = Number(item.downtimeend || 0);
          const end = downtimeEnd || now;
          const reasonValue = item.reasonname || 'Down';

          return {
            start,
            end,
            reason: reasonValue === '-' ? 'No Reason' : reasonValue,
          };
        })
        .filter((record) => record.start && record.end && record.end > record.start)
        .sort((left, right) => left.start - right.start);

      const segments = [];
      let cursor = timelineStart;

      records.forEach((record) => {
        const downtimeStart = Math.max(record.start, timelineStart);
        const downtimeEnd = Math.min(record.end, eventEnd);

        // console.log('Downtime clipping debug:', {
        //   originalStart: record.start,
        //   originalStartDate: new Date(record.start),
        //   originalEnd: record.end,
        //   originalEndDate: new Date(record.end),
        //   clippedStart: downtimeStart,
        //   clippedStartDate: new Date(downtimeStart),
        //   clippedEnd: downtimeEnd,
        //   clippedEndDate: new Date(downtimeEnd),
        //   shiftStart: timelineStart,
        //   shiftStartDate: new Date(timelineStart),
        //   eventEnd,
        //   eventEndDate: new Date(eventEnd),
        // });

        if (downtimeEnd <= timelineStart || downtimeStart >= eventEnd) {
          return;
        }

        if (downtimeStart > cursor) {
          segments.push(...this.getGapSegments(cursor, downtimeStart, reasonColors));
        }

        const segmentStart = Math.max(cursor, downtimeStart);

        if (downtimeEnd > segmentStart) {
          segments.push({
            start: segmentStart,
            end: downtimeEnd,
            reason: record.reason,
            duration: downtimeEnd - segmentStart,
            color: reasonColors[record.reason] || reasonColors.Down || '#C62828',
          });
        }

        cursor = Math.max(cursor, downtimeEnd);
      });

      if (cursor < eventEnd) {
        segments.push(...this.getGapSegments(cursor, eventEnd, reasonColors));
      }

      if (eventEnd < timelineEnd) {
        segments.push({
          start: eventEnd,
          end: timelineEnd,
          reason: 'Empty',
          duration: timelineEnd - eventEnd,
          color: this.emptySegmentColor,
          empty: true,
        });
      }

      // console.table(
      //   segments.map((s) => ({
      //     reason: s.reason,
      //     start: this.formatSegmentTime(s.start),
      //     end: this.formatSegmentTime(s.end),
      //     mins: ((s.end - s.start) / 60000).toFixed(2),
      //     widthPct: ((s.duration / this.max) * 100).toFixed(2),
      //   })),
      // );

      return segments;
    },

    renderEventData() {
      if (!this.shiftStartTimestamp || !this.shiftEndTimestamp) {
        return [];
      }

      const clampedSegments = (this.eventData || [])
        .map((segment) => {
          const start = Math.max(segment.start, this.shiftStartTimestamp);
          const end = Math.min(segment.end, this.shiftEndTimestamp);

          return {
            ...segment,
            start,
            end,
            duration: Math.max(end - start, 0),
          };
        })
        .filter((segment) => segment.duration > 0)
        .sort((left, right) => left.start - right.start);

      return this.mergeAdjacentRenderSegments(
        this.mergeTinyRenderSegments(
          this.mergeAdjacentRenderSegments(clampedSegments),
        ),
      );
    },

    durationByReason() {
      return (this.eventData || []).reduce((durationMap, item) => {
        if (!item.empty && item.reason) {
          return {
            ...durationMap,
            [item.reason]: (durationMap[item.reason] || 0) + item.duration,
          };
        }

        return durationMap;
      }, {});
    },

    visibleEventReasons() {
      const configuredReasons = Object.keys(
        this.config?.dashboard?.departmentcolors || {},
      ).filter(
        (reason) => (this.durationByReason[reason] || 0) >= 0,
      );

      const extraReasons = Object.keys(this.durationByReason).filter(
        (reason) => (
          !configuredReasons.includes(reason)
          && this.durationByReason[reason] > 0
        ),
      );

      return configuredReasons.concat(extraReasons);
    },

    emptySegmentColor() {
      return this.$vuetify.theme.dark
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(0, 0, 0, 0.12)';
    },

    shiftStartTimestamp() {
      return this.businessDayStartTimestamp || null;
    },

    renderPlannedEvent() {
      return this.plannedEvent || [];
    },
  },

  methods: {
    segmentStyle(duration, total, color) {
      if (!total) {
        return {
          width: '0%',
          backgroundColor: color || '#334',
        };
      }

      const width = Math.min(Math.max((duration / total) * 100, 0), 100);

      return {
        width: `${width}%`,
        backgroundColor: color || '#334',
      };
    },

    timelineSegmentStyle(segment) {
      if (!this.shiftStartTimestamp || !this.shiftEndTimestamp) {
        return {
          left: '0%',
          width: '0%',
          backgroundColor: segment.color || '#334',
        };
      }

      const timelineStart = this.shiftStartTimestamp;
      const timelineEnd = this.shiftEndTimestamp;
      const start = Math.min(Math.max(segment.start, timelineStart), timelineEnd);
      const end = Math.min(Math.max(segment.end, timelineStart), timelineEnd);
      const left = ((start - timelineStart) / this.max) * 100;
      const width = ((Math.max(end - start, 0)) / this.max) * 100;

      return {
        left: `${Math.min(Math.max(left, 0), 100)}%`,
        width: `${Math.min(Math.max(width, 0), 100)}%`,
        backgroundColor: segment.empty ? this.emptySegmentColor : segment.color || '#334',
      };
    },

    mergeAdjacentRenderSegments(segments = []) {
      return segments.reduce((mergedSegments, segment) => {
        const previous = mergedSegments[mergedSegments.length - 1];
        const canMerge = previous
          && previous.reason === segment.reason
          && Boolean(previous.empty) === Boolean(segment.empty)
          && previous.end >= segment.start;

        if (!canMerge) {
          return mergedSegments.concat({ ...segment });
        }

        const mergedSegment = {
          ...previous,
          end: Math.max(previous.end, segment.end),
        };
        mergedSegment.duration = mergedSegment.end - mergedSegment.start;

        return mergedSegments.slice(0, -1).concat(mergedSegment);
      }, []);
    },

    mergeTinyRenderSegments(segments = []) {
      const mergedSegments = [];
      let index = 0;

      while (index < segments.length) {
        const segment = segments[index];

        if (
          segment.empty
          || segment.duration >= this.minRenderSegmentDuration
          || segments.length === 1
        ) {
          mergedSegments.push({ ...segment });
          index += 1;
        } else {
          const next = segments[index + 1];
          const previous = mergedSegments[mergedSegments.length - 1];
          const canMergePrevious = previous && Boolean(previous.empty) === Boolean(segment.empty);
          const canMergeNext = next && Boolean(next.empty) === Boolean(segment.empty);

          if (canMergePrevious) {
            const mergedPrevious = {
              ...previous,
              end: Math.max(previous.end, segment.end),
            };
            mergedPrevious.duration = mergedPrevious.end - mergedPrevious.start;

            mergedSegments.splice(mergedSegments.length - 1, 1, mergedPrevious);
            index += 1;
          } else if (canMergeNext) {
            mergedSegments.push({
              ...next,
              start: segment.start,
              duration: next.end - segment.start,
            });
            index += 2;
          } else {
            mergedSegments.push({ ...segment });
            index += 1;
          }
        }
      }

      return mergedSegments;
    },

    getPlanningCoverageSegments(start, end) {
      return (this.plannedEvent || [])
        .filter((segment) => !segment.empty)
        .map((segment) => ({
          start: Math.max(start, Number(segment.displayStart || segment.pStart || 0)),
          end: Math.min(end, Number(segment.displayEnd || segment.pEnd || 0)),
        }))
        .filter((segment) => segment.start < segment.end)
        .sort((left, right) => left.start - right.start);
    },

    getGapSegments(start, end, reasonColors = {}) {
      if (end <= start) {
        return [];
      }

      if (this.machineStatus !== 'NOPLAN') {
        return [{
          start,
          end,
          reason: 'Running',
          duration: end - start,
          color: reasonColors.Running || '#038F33',
        }];
      }

      const segments = [];
      let cursor = start;

      this.getPlanningCoverageSegments(start, end).forEach((planSegment) => {
        if (planSegment.start > cursor) {
          segments.push({
            start: cursor,
            end: planSegment.start,
            reason: 'No Plan',
            duration: planSegment.start - cursor,
            color: reasonColors['No Plan'] || '#808080',
          });
        }

        segments.push({
          start: Math.max(cursor, planSegment.start),
          end: planSegment.end,
          reason: 'PLANNING',
          duration: planSegment.end - Math.max(cursor, planSegment.start),
          color: reasonColors.PLANNING || '#8E44AD',
        });

        cursor = Math.max(cursor, planSegment.end);
      });

      if (cursor < end) {
        segments.push({
          start: cursor,
          end,
          reason: 'No Plan',
          duration: end - cursor,
          color: reasonColors['No Plan'] || '#808080',
        });
      }

      return segments.filter((segment) => segment.duration > 0);
    },

    hasReadableLabel(segment) {
      return ((segment.duration || 0) / this.max) >= 0.05;
    },

    formatSegmentTime(timestamp) {
      if (!timestamp) return '';
      return new Date(timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    },

    formatDuration(ms) {
      if (!ms || ms <= 0) return '0m';
      const totalMins = Math.round(ms / 60000);
      const hours = Math.floor(totalMins / 60);
      const mins = totalMins % 60;
      if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
      if (hours > 0) return `${hours}h`;
      return `${mins}m`;
    },

    segmentTitle(segment, fallbackLabel = null) {
      const label = fallbackLabel || (segment.empty ? 'Future time' : segment.reason);
      const start = segment.start || segment.pStart;
      const end = segment.end || segment.pEnd;

      if (!start || !end) return label;

      const duration = end - start;
      return `${label}\n${this.formatSegmentTime(start)} – ${this.formatSegmentTime(end)}  (${this.formatDuration(duration)})`;
    },

    plannedSegmentTitle(segment) {
      const label = segment.empty ? 'Future' : (segment.partname || 'Plan');
      const start = segment.displayStart || segment.pStart;
      const end = segment.displayEnd || segment.pEnd;

      if (!start || !end) return label;

      const duration = end - start;
      return `${label}\n${this.formatSegmentTime(segment.pStart)} – ${this.formatSegmentTime(segment.pEnd)}  (${this.formatDuration(duration)})`;
    },

    reasonColor(reason) {
      const reasonColors = this.config?.dashboard?.departmentcolors || {};
      return reasonColors[reason] || reasonColors.Down || '#C62828';
    },

    chipStyle(bgColor) {
      return {
        backgroundColor: bgColor,
        color: this.contrastColor(bgColor),
        border: `1px solid ${this.contrastColor(bgColor) === '#000' ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.15)'}`,
      };
    },

    contrastColor(hex) {
      const c = hex.replace('#', '');
      const r = parseInt(c.substring(0, 2), 16);
      const g = parseInt(c.substring(2, 4), 16);
      const b = parseInt(c.substring(4, 6), 16);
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
  gap: 3px;
}

.timeline-row {
  display: flex;
  width: 100%;
  height: 18px;
  min-height: 14px;
  overflow: hidden;
  border-radius: 4px;
  flex: 0 1 18px;
}

.timeline-row--absolute {
  position: relative;
  display: block;
}

.planned-row {
  background-color: rgba(3, 143, 51, 0.15);
  border-radius: 4px;
}

.planned-segment {
  width: 100%;
  background-color: #038F33;
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0 8px;
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  border-radius: 4px;
}

.segment {
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
  font-size: 12px;
  font-weight: 700;
  padding: 0 4px;
  line-height: 1;
  text-overflow: ellipsis;
  box-sizing: border-box;
}

.segment--absolute {
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 0;
  padding: 0;
}

.segment--empty {
  text-shadow: none;
  opacity: 1;
  background-image: repeating-linear-gradient(45deg,
      rgba(255, 255, 255, 0.08) 0,
      rgba(255, 255, 255, 0.08) 4px,
      transparent 4px,
      transparent 8px);
}

.timeline-scale {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  overflow: hidden;
  color: var(--sw-muted);
  font-size: 9px;
  flex: 0 1 auto;
  line-height: 1.2;
}

.chips-row {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  gap: 2px;
  flex-shrink: 0;
  min-height: 15px;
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
