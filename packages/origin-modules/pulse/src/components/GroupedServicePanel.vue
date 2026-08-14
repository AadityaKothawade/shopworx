<template>
  <div>
    <v-expansion-panels v-model="openPanels" multiple accordion>
      <v-expansion-panel
        v-for="group in groupsWithServices"
        :key="group.id"
      >
        <v-expansion-panel-header>
          <div class="d-flex align-center">
            <v-icon small class="mr-2">{{ group.icon }}</v-icon>
            <span class="font-weight-medium">{{ $t(group.labelKey) }}</span>
            <v-spacer />
            <v-chip
              x-small
              :color="group.allUp ? 'success' : 'error'"
              dark
              class="mr-4"
            >
              {{ group.upCount }} / {{ group.services.length }} UP
            </v-chip>
          </div>
        </v-expansion-panel-header>

        <v-expansion-panel-content>
          <v-simple-table dense>
            <thead>
              <tr>
                <th class="text-left">{{ $t('pulse.labels.component') }}</th>
                <th class="text-left">{{ $t('pulse.labels.statusLabel') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptimeLabel') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime1d') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime7d') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime30d') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="svc in group.services" :key="svc.name">
                <td>{{ svc.name }}</td>
                <td>
                  <v-chip x-small :color="chipColor(svc.status)" dark>
                    {{ $t(`pulse.status.${svc.status}`) || svc.status }}
                  </v-chip>
                </td>
                <td>{{ svc.uptime }}</td>
                <td>{{ svc.uptime1d }}</td>
                <td>{{ svc.uptime7d }}</td>
                <td>{{ svc.uptime30d }}</td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-expansion-panel-content>
      </v-expansion-panel>

      <v-expansion-panel v-if="otherServices.length > 0" key="other">
        <v-expansion-panel-header>
          <div class="d-flex align-center">
            <v-icon small class="mr-2">mdi-dots-horizontal</v-icon>
            <span class="font-weight-medium">{{ $t('pulse.groups.other') }}</span>
            <v-spacer />
            <v-chip
              x-small
              :color="otherAllUp ? 'success' : 'error'"
              dark
              class="mr-4"
            >
              {{ otherUpCount }} / {{ otherServices.length }} UP
            </v-chip>
          </div>
        </v-expansion-panel-header>
        <v-expansion-panel-content>
          <v-simple-table dense>
            <thead>
              <tr>
                <th class="text-left">{{ $t('pulse.labels.component') }}</th>
                <th class="text-left">{{ $t('pulse.labels.statusLabel') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptimeLabel') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime1d') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime7d') }}</th>
                <th class="text-left">{{ $t('pulse.labels.uptime30d') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="svc in otherServices" :key="svc.name">
                <td>{{ svc.name }}</td>
                <td>
                  <v-chip x-small :color="chipColor(svc.status)" dark>
                    {{ $t(`pulse.status.${svc.status}`) || svc.status }}
                  </v-chip>
                </td>
                <td>{{ svc.uptime }}</td>
                <td>{{ svc.uptime1d }}</td>
                <td>{{ svc.uptime7d }}</td>
                <td>{{ svc.uptime30d }}</td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-expansion-panel-content>
      </v-expansion-panel>
    </v-expansion-panels>
  </div>
</template>

<script>
import { SERVICE_GROUPS } from '../config/groups';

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

function enrichService(svc, uptimeHistory) {
  const hist = uptimeHistory[svc.name] || {};
  return {
    name: svc.name,
    status: svc.status,
    uptime: svc.uptimeSeconds !== undefined ? formatUptime(svc.uptimeSeconds) : '—',
    uptime1d: hist['1d'] != null ? `${hist['1d'].percent.toFixed(1)}%` : '—',
    uptime7d: hist['7d'] != null ? `${hist['7d'].percent.toFixed(1)}%` : '—',
    uptime30d: hist['30d'] != null ? `${hist['30d'].percent.toFixed(1)}%` : '—',
  };
}

export default {
  name: 'GroupedServicePanel',

  props: {
    services: { type: Array, default: () => [] },
    uptimeHistory: { type: Object, default: () => ({}) },
  },

  data() {
    // Default open: indices of groups with defaultOpen=true
    const defaultOpen = SERVICE_GROUPS
      .map((g, i) => (g.defaultOpen ? i : null))
      .filter((i) => i !== null);
    return { openPanels: defaultOpen };
  },

  computed: {
    serviceMap() {
      const map = {};
      this.services.forEach((s) => { map[s.name] = s; });
      return map;
    },

    assignedNames() {
      const set = new Set();
      SERVICE_GROUPS.forEach((g) => g.services.forEach((n) => set.add(n)));
      return set;
    },

    groupsWithServices() {
      return SERVICE_GROUPS.map((group) => {
        const svcs = group.services
          .filter((name) => this.serviceMap[name])
          .map((name) => enrichService(this.serviceMap[name], this.uptimeHistory));
        const upCount = svcs.filter((s) => s.status === 'UP').length;
        return {
          ...group,
          services: svcs,
          upCount,
          allUp: upCount === svcs.length && svcs.length > 0,
        };
      }).filter((g) => g.services.length > 0);
    },

    otherServices() {
      return this.services
        .filter((s) => !this.assignedNames.has(s.name))
        .map((s) => enrichService(s, this.uptimeHistory));
    },

    otherUpCount() {
      return this.otherServices.filter((s) => s.status === 'UP').length;
    },

    otherAllUp() {
      return this.otherUpCount === this.otherServices.length && this.otherServices.length > 0;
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
