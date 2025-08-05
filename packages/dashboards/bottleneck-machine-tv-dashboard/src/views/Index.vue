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
    await this.getServerTime();
    await this.getMachines();
    await this.getShifts();
    await this.getBusinessTime();
    this.serverTime = this.currentTime;
    const cell = this.$route.query.cell || null;
    await this.getDashboardData(cell);
    this.timeInterval = setInterval(async () => {
      await this.getBusinessTime();
      await this.getDashboardData(cell);
    }, 60000);
    this.setLoading(false);
  },
  beforeDestroy() {},
  computed: {
    ...mapState('bottleneckMachineTvDashboard', ['loading']),
  },
  methods: {
    ...mapActions('bottleneckMachineTvDashboard', [
      'getShifts',
      'getServerTime',
      'getBusinessTime',
      'getDashboardData',
      'getMachines',
    ]),
    ...mapMutations('bottleneckMachineTvDashboard', ['setLoading']),
  },
};
</script>
