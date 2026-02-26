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
    await this.getBusinessHours();
  },
  beforeDestroy() {},
  computed: {
    ...mapState('realtimeStatusDashboard', ['loading']),
  },
  methods: {
    ...mapActions('realtimeStatusDashboard', ['getBusinessHours']),
  },
};
</script>
