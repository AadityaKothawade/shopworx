<template>
  <v-row>
    <v-col cols="12" sm="6" md="4" v-for="check in checks" :key="check.key">
      <v-card
        :color="cardColor(check.value)"
        dark
        class="text-center pa-4"
        v-bind="check.href
          ? { href: check.href, target: '_blank', rel: 'noopener noreferrer' }
          : {}"
        :ripple="!!check.href"
        style="text-decoration: none;"
      >
        <v-icon large>{{ cardIcon(check.value) }}</v-icon>
        <div class="text-subtitle-1 mt-2">
          {{ check.label }}
          <v-icon v-if="check.href" small class="ml-1">mdi-open-in-new</v-icon>
        </div>
        <div class="text-h6 font-weight-bold">
          {{ $t(`pulse.status.${check.value}`) || check.value }}
        </div>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: 'PlatformChecks',
  props: {
    dataLogger: { type: String, default: 'UNKNOWN' },
    integrations: { type: String, default: 'UNKNOWN' },
    monitReachable: { type: Boolean, default: false },
    mmonitUrl: { type: String, default: null },
  },
  computed: {
    checks() {
      return [
        {
          key: 'dataLogger',
          label: this.$t('pulse.labels.dataLogger'),
          value: this.dataLogger,
        },
        {
          key: 'integrations',
          label: this.$t('pulse.labels.integrations'),
          value: this.integrations,
        },
        {
          key: 'monit',
          label: this.$t('pulse.labels.monitReachable'),
          value: this.monitReachable ? 'UP' : 'DOWN',
          href: this.mmonitUrl || null,
        },
      ];
    },
  },
  methods: {
    cardColor(value) {
      const map = {
        ACTIVE: 'success',
        UP: 'success',
        STALE: 'warning',
        MISSING: 'error',
        DOWN: 'error',
      };
      return map[value] || 'grey';
    },
    cardIcon(value) {
      const map = {
        ACTIVE: 'mdi-check-circle',
        UP: 'mdi-check-circle',
        STALE: 'mdi-clock-alert',
        MISSING: 'mdi-file-remove',
        DOWN: 'mdi-close-circle',
      };
      return map[value] || 'mdi-help-circle';
    },
  },
};
</script>
