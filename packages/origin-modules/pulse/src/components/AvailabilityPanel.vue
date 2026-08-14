<template>
  <v-card class="mb-4">
    <v-card-title class="d-flex align-center">
      <v-icon class="mr-2">mdi-chart-timeline-variant</v-icon>
      {{ $t('pulse.availability.title') }}
      <v-spacer />
      <template v-if="availability">
        <v-chip
          small
          :color="availability.status === 'UP' ? 'success' : 'error'"
          dark
          class="mr-2"
        >
          {{ $t(`pulse.status.${availability.status}`) }}
        </v-chip>
        <span class="caption grey--text">{{ availability.responseTimeMs }}ms</span>
      </template>
    </v-card-title>

    <v-card-text>
      <!-- Uptime percentage summary -->
      <div class="d-flex align-center mb-3">
        <span class="body-2 font-weight-medium">
          {{ uptime30dLabel }}
        </span>
        <span class="caption grey--text ml-1">{{ $t('pulse.availability.last30days') }}</span>
      </div>

      <!-- 30-day uptime bar -->
      <div class="d-flex align-center mb-1" style="gap: 2px;">
        <v-tooltip
          v-for="day in uptimeDays"
          :key="day.dateStr"
          bottom
        >
          <template #activator="{ on }">
            <div
              class="uptime-bar-segment"
              :style="segmentStyle(day)"
              v-on="on"
            />
          </template>
          <span>{{ day.label }}</span>
        </v-tooltip>
      </div>

      <div class="d-flex justify-space-between caption grey--text mb-4">
        <span>{{ $t('pulse.availability.daysAgo', { n: 30 }) }}</span>
        <span>{{ $t('pulse.availability.today') }}</span>
      </div>

      <v-divider class="mb-3" />

      <!-- Incident log -->
      <div class="caption text--secondary font-weight-medium mb-2">
        {{ $t('pulse.availability.incidents') }}
      </div>

      <div v-if="loading" class="text-center py-2">
        <v-progress-circular indeterminate size="20" color="primary" />
      </div>

      <div
        v-else-if="incidents.length === 0"
        class="caption grey--text py-1"
      >
        {{ $t('pulse.availability.noIncidents') }}
      </div>

      <v-list v-else dense>
        <v-list-item
          v-for="(incident, i) in incidents"
          :key="i"
          class="px-0"
        >
          <v-list-item-icon class="mr-2 my-auto">
            <v-icon small :color="incident.ongoing ? 'error' : 'warning'">
              {{ incident.ongoing ? 'mdi-alert-circle' : 'mdi-alert-circle-outline' }}
            </v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title class="caption">
              {{ incident.startLabel }}
              <span class="grey--text"> — </span>
              {{ incident.ongoing ? $t('pulse.availability.ongoing') : incident.endLabel }}
            </v-list-item-title>
            <v-list-item-subtitle class="caption grey--text">
              {{ $t('pulse.availability.duration') }}: {{ incident.durationLabel }}
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>

<script>
import ApiService from '@shopworx/services/api/api.service';

const HISTORY_HOURS = 720; // 30 days (server cap)
const MS_PER_DAY = 86400000;

function formatTs(tsMs) {
  return new Date(tsMs).toLocaleString();
}

function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default {
  name: 'AvailabilityPanel',

  props: {
    availability: { type: Object, default: null },
    uptimeHistory: { type: Object, default: () => ({}) },
  },

  data() {
    return {
      rawHistory: [],
      loading: false,
    };
  },

  computed: {
    uptime30d() {
      const hist = this.uptimeHistory['platform-http'];
      return hist && hist['30d'] ? hist['30d'].percent : null;
    },

    uptime30dLabel() {
      return this.uptime30d != null ? `${this.uptime30d.toFixed(2)}%` : '—';
    },

    uptimeDays() {
      const now = Date.now();
      return Array.from({ length: 30 }, (_, i) => {
        const dayStart = now - (30 - i) * MS_PER_DAY;
        const dayEnd = dayStart + MS_PER_DAY;
        const date = new Date(dayStart);
        const dateStr = date.toLocaleDateString();

        const daySnaps = this.rawHistory.filter((s) => {
          const t = s.ts * 1000;
          return t >= dayStart && t < dayEnd;
        });

        if (daySnaps.length === 0) {
          return { dateStr, color: 'grey', label: `${dateStr}: No data` };
        }

        const upCount = daySnaps.filter((s) => s.status === 'UP').length;
        const pct = Math.round((upCount / daySnaps.length) * 100);
        let color;
        if (pct === 100) color = 'success';
        else if (pct >= 50) color = 'warning';
        else color = 'error';

        return {
          dateStr,
          color,
          label: `${dateStr}: ${pct}% uptime`,
        };
      });
    },

    incidents() {
      if (!this.rawHistory.length) return [];
      const result = [];
      let current = null;

      this.rawHistory.forEach((snap) => {
        if (snap.status === 'DOWN') {
          if (!current) {
            current = { startMs: snap.ts * 1000, endMs: snap.ts * 1000 };
          } else {
            current.endMs = snap.ts * 1000;
          }
        } else if (current) {
          result.push(Object.assign({}, current, { ongoing: false }));
          current = null;
        }
      });
      if (current) result.push(Object.assign({}, current, { ongoing: true }));

      return result.map((inc) => ({
        startLabel: formatTs(inc.startMs),
        endLabel: formatTs(inc.endMs),
        durationLabel: formatDuration(inc.endMs - inc.startMs),
        ongoing: inc.ongoing,
      })).reverse(); // newest first
    },
  },

  mounted() {
    this.fetchHistory();
  },

  methods: {
    segmentStyle(day) {
      const colorMap = {
        success: '#4caf50',
        warning: '#ff9800',
        error: '#f44336',
        grey: '#e0e0e0',
      };
      return {
        flex: 1,
        height: '32px',
        borderRadius: '2px',
        backgroundColor: colorMap[day.color] || '#e0e0e0',
        cursor: 'default',
      };
    },

    async fetchHistory() {
      this.loading = true;
      try {
        const { data } = await ApiService.get(
          `/api/pulse/history/platform-http?hours=${HISTORY_HOURS}`,
        );
        this.rawHistory = data.history || [];
      } catch (_) {
        this.rawHistory = [];
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>
