<template>
  <div style="height: 100%">
    <v-row v-if="currentDate">
    <v-col cols="12">
      <DowntimeByMachine v-show="currentComponent === 'DowntimeByMachine'" />
      <CycleTimeAnalysis v-show="currentComponent === 'CycleTimeAnalysis'" />
    </v-col>
  </v-row>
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
  data() {
    return {
      currentComponent: 'DowntimeByMachine',
      intervalId: null,
    };
  },
  mounted() {
    this.intervalId = setInterval(() => {
      this.currentComponent = this.currentComponent === 'DowntimeByMachine'
        ? 'CycleTimeAnalysis'
        : 'DowntimeByMachine';
    }, 10000); // switch every 10 seconds
  },
  beforeDestroy() {
    clearInterval(this.intervalId);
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
