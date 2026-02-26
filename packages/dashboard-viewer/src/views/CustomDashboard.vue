<template>
  <div>
    <dashboard-connection-status />
    <router-view />
    <dashboard-footer :text="footer.text" v-if="showFooter" />
  </div>
</template>

<script>
import { mapActions, mapState, mapGetters } from 'vuex';
import DashboardConnectionStatus from '../components/DashboardConnectionStatus.vue';
import DashboardFooter from '../components/DashboardFooter.vue';

export default {
  name: 'CustomDashboard',
  components: {
    DashboardConnectionStatus,
    DashboardFooter,
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('dashboard', ['machines']),
    ...mapGetters('helper', ['footer']),
    showFooter() {
      return this.footer?.display;
    },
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
