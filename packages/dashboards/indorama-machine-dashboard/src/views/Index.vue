<template>
  <div style="height: 100%">
    <v-progress-circular
      v-if="loading"
      :size="100"
      :width="7"
      color="primary"
      indeterminate
      style="position: absolute; top: 50%; left: 50%; z-index: 1"
    >Loading...</v-progress-circular>
    <template v-else>
      <config-drawer />
      <router-view />
    </template>
  </div>
</template>

<script>
import { mapActions, mapMutations, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
  },
  computed: {
    ...mapState('indoramaMachineDashboard', ['loading', 'config']),
  },
  async created() {
    this.setShowHeaderButtons(true);
    this.setShowHomeButton(true);
    await this.GET_CONFIG();
    const machineName = this.$route.query.machine || null;
    await this.GET_MACHINE_MASTER_DATA();
    if (machineName) {
      this.SET_SELECTED_MACHINE(machineName);
    }
    this.SET_DEFAULT_SELECTION(machineName);
    await this.GET_DASHBOARD_DATA();
  },
  beforeDestroy() {
    this.setShowHeaderButtons(true);
  },
  methods: {
    ...mapMutations('helper', ['setShowHeaderButtons', 'setShowHomeButton']),
    ...mapMutations('indoramaMachineDashboard', ['SET_SELECTED_MACHINE']),
    ...mapActions('indoramaMachineDashboard', ['GET_CONFIG', 'GET_DASHBOARD_DATA', 'GET_MACHINE_MASTER_DATA', 'SET_DEFAULT_SELECTION']),
  },
};
</script>
