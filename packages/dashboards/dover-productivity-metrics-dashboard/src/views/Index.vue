<template>
  <div style="height: 100%">
    <dashboard-loading v-if="loading" />
    <div v-show="!loading">
      <config-drawer />
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </div>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

import ConfigDrawer from '../components/ConfigDrawer.vue';
import DashboardLoading from '../components/DashboardLoading.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    DashboardLoading,
  },
  data() {
    return {};
  },
  async created() {
    this.setLoading(true);
    await this.getShifts();
    await this.getBusinessTime();
    this.serverTime = this.currentTime;
    await this.getReportData(this.lineName);
    this.timeInterval = setInterval(async () => {
      await this.getBusinessTime();
      await this.getReportData(this.lineName);
    }, 60000);
    this.setLoading(false);
  },
  beforeDestroy() {},
  computed: {
    ...mapState('doverProductivityMetricsDashboard', ['loading']),
    lineName() {
      return this.$route.query.line || 'DU Line 1';
    },
  },
  methods: {
    ...mapActions('doverProductivityMetricsDashboard', [
      'getShifts',
      'getBusinessTime',
      'getReportData',
    ]),
    ...mapMutations('doverProductivityMetricsDashboard', ['setLoading']),
  },
};
</script>
