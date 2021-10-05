<template>
  <div>
    <dashboard-connection-status />
    <router-view />
  </div>
</template>

<script>
import { mapActions, mapState } from 'vuex';
import DashboardConnectionStatus from '../components/DashboardConnectionStatus.vue';

export default {
  name: 'CustomDashboard',
  components: {
    DashboardConnectionStatus,
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('dashboard', ['machines']),
  },
  async created() {
    if (!this.me) {
      await this.getMe();
    }
    if (!this.machines.length) {
      await this.fetchMachines();
    }
  },
  methods: {
    ...mapActions('user', ['getMe']),
    ...mapActions('dashboard', ['fetchMachines']),
  },
};
</script>
