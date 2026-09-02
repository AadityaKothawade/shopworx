<template>
  <v-card class="mb-4">
    <v-card-title>{{ $t('pulse.title') }} — Components</v-card-title>
    <v-data-table
      :headers="headers"
      :items="rows"
      :items-per-page="-1"
      hide-default-footer
      dense
    >
      <template #item.status="{ item }">
        <v-chip
          small
          :color="chipColor(item.status)"
          dark
        >
          {{ $t(`pulse.status.${item.status}`) || item.status }}
        </v-chip>
      </template>
      <template #item.uptime="{ item }">
        {{ item.uptime }}
      </template>
    </v-data-table>
  </v-card>
</template>

<script>
function formatUptime(seconds) {
  if (seconds == null) return '—';
  const totalMinutes = Math.floor(seconds / 60);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(' ');
}

export default {
  name: 'ComponentTable',
  props: {
    services: { type: Array, default: () => [] },
    uptimeHistory: { type: Object, default: () => ({}) },
  },
  computed: {
    headers() {
      return [
        { text: this.$t('pulse.labels.component'), value: 'name' },
        { text: this.$t('pulse.labels.statusLabel'), value: 'status' },
        { text: this.$t('pulse.labels.uptimeLabel'), value: 'uptime' },
        { text: this.$t('pulse.labels.uptime1d'), value: 'uptime1d' },
        { text: this.$t('pulse.labels.uptime7d'), value: 'uptime7d' },
        { text: this.$t('pulse.labels.uptime30d'), value: 'uptime30d' },
      ];
    },
    rows() {
      return this.services.map((s) => {
        const hist = this.uptimeHistory[s.name] || {};
        return {
          name: s.name,
          status: s.status,
          uptime: s.uptimeSeconds !== undefined ? formatUptime(s.uptimeSeconds) : '—',
          uptime1d: hist['1d'] != null ? `${hist['1d'].percent.toFixed(1)}%` : '—',
          uptime7d: hist['7d'] != null ? `${hist['7d'].percent.toFixed(1)}%` : '—',
          uptime30d: hist['30d'] != null ? `${hist['30d'].percent.toFixed(1)}%` : '—',
        };
      });
    },
  },
  methods: {
    chipColor(status) {
      const map = { UP: 'success', DOWN: 'error' };
      return map[status] || 'grey';
    },
  },
};
</script>
