<template>
  <v-container fluid>
    <portal to="app-header">
      <span>{{ $t('pulse.title') }}</span>
    </portal>

    <div class="text-subtitle-1 grey--text mb-4">{{ $t('pulse.subtitle') }}</div>

    <v-alert v-if="error" type="error" dismissible class="mb-4">
      {{ error }}
    </v-alert>

    <div v-if="loading && !health" class="text-center py-8">
      <v-progress-circular indeterminate color="primary" />
      <div class="mt-2 grey--text">{{ $t('pulse.labels.refreshing') }}</div>
    </div>

    <template v-if="health">
      <status-overview
        :platform-status="health.platformStatus"
        :uptime-hours="health.uptimeHours"
        :last-refresh="lastRefresh"
      />

      <platform-checks
        :data-logger="health.components.dataLogger"
        :integrations="health.components.integrations"
        :monit-reachable="health.monit && health.monit.reachable"
        :mmonit-url="health.links && health.links.mmonit"
        class="mb-4"
      />

      <availability-panel
        :availability="health.availability"
        :uptime-history="mergedUptimeHistory"
      />

      <grouped-service-panel
        :services="(health.monit && health.monit.services) || []"
        :uptime-history="mergedUptimeHistory"
      />
    </template>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import StatusOverview from '../components/StatusOverview.vue';
import PlatformChecks from '../components/PlatformChecks.vue';
import AvailabilityPanel from '../components/AvailabilityPanel.vue';
import GroupedServicePanel from '../components/GroupedServicePanel.vue';

export default {
  name: 'PulseIndex',
  components: {
    StatusOverview,
    PlatformChecks,
    AvailabilityPanel,
    GroupedServicePanel,
  },
  data() {
    return { refreshInterval: null };
  },
  computed: {
    ...mapState('pulse', ['health', 'loading', 'error', 'lastRefresh']),
    mergedUptimeHistory() {
      if (!this.health) return {};
      return { ...this.health.uptimeHistory, ...this.health.mmonitUptimeHistory };
    },
  },
  mounted() {
    this.fetchHealth();
    this.refreshInterval = setInterval(() => this.fetchHealth(), 60000);
  },
  beforeDestroy() {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  },
  methods: {
    ...mapActions('pulse', ['fetchHealth']),
  },
};
</script>
