<template>
  <v-container fluid>
    <portal to="app-header">
      {{ $t('bottleneckMachine') }}
    </portal>
    <component :is="component" />
  </v-container>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import ProductionSupervisorDashboard from '../components/ProductionSupervisorDashboard.vue';

export default {
  name: 'bottleneckMachine',
  components: {
    ProductionSupervisorDashboard,
  },
  computed: {
    ...mapGetters('user', ['roleName']),
    ...mapState('user', ['licenses']),
    isCnc() {
      return this.licenses.length === 1 && this.licenses[0].assetId === 9;
    },
    component() {
      if (this.isCnc) {
        return 'machine-dashboard';
      }
      switch (this.roleName) {
        case 'planthead':
          return 'production-supervisor-dashboard';
        default:
          return 'production-supervisor-dashboard';
      }
    },
  },
};
</script>
