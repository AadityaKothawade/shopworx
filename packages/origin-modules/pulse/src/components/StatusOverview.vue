<template>
  <v-card class="mb-4" :color="bannerColor" dark>
    <v-card-text class="d-flex align-center justify-space-between">
      <div class="d-flex align-center">
        <v-icon large class="mr-3">{{ bannerIcon }}</v-icon>
        <div>
          <div class="text-h5 font-weight-bold">{{ statusLabel }}</div>
          <div class="text-subtitle-1">
            {{ $t('pulse.labels.uptime') }}: {{ formattedUptime }}
          </div>
        </div>
      </div>
      <div class="text-right text-caption" v-if="lastRefresh">
        {{ $t('pulse.labels.lastRefresh') }}<br />
        {{ formattedRefresh }}
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'StatusOverview',
  props: {
    platformStatus: { type: String, default: 'UNKNOWN' },
    uptimeHours: { type: Number, default: 0 },
    lastRefresh: { type: String, default: null },
  },
  computed: {
    bannerColor() {
      const map = { HEALTHY: 'success', DEGRADED: 'warning', DOWN: 'error' };
      return map[this.platformStatus] || 'grey';
    },
    bannerIcon() {
      const map = {
        HEALTHY: 'mdi-check-circle',
        DEGRADED: 'mdi-alert-circle',
        DOWN: 'mdi-close-circle',
      };
      return map[this.platformStatus] || 'mdi-help-circle';
    },
    statusLabel() {
      return this.$t(`pulse.status.${this.platformStatus}`) || this.platformStatus;
    },
    formattedUptime() {
      const totalMinutes = Math.round(this.uptimeHours * 60);
      const days = Math.floor(totalMinutes / 1440);
      const hours = Math.floor((totalMinutes % 1440) / 60);
      const mins = totalMinutes % 60;
      const parts = [];
      if (days > 0) parts.push(`${days}d`);
      if (hours > 0) parts.push(`${hours}h`);
      parts.push(`${mins}m`);
      return parts.join(' ');
    },
    formattedRefresh() {
      if (!this.lastRefresh) return '';
      return new Date(this.lastRefresh).toLocaleTimeString();
    },
  },
};
</script>
