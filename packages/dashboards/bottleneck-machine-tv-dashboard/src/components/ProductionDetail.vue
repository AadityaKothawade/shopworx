<template>
  <div style="height: 100%">
      <DowntimeByMachine  style="height: 50%; width: 100%;"/>
      <CycleTimeAnalysis  style="height: 50%; width: 100%;"/>
  </div>
</template>

<script>
import { mapState } from 'vuex';
import DowntimeByMachine from './widgets/DowntimeByMachine.vue';
import CycleTimeAnalysis from './widgets/CycleTimeAnalysis.vue';

export default {
  name: 'ProductionDetail',
  components: {
    DowntimeByMachine,
    CycleTimeAnalysis,
  },
  computed: {
    ...mapState('bottleneckMachineTvDashboard', [
      'currentDate',
      'loading',
    ]),
    isMobile() {
      return this.$vuetify.breakpoint.xsOnly;
    },
  },
};
</script>
