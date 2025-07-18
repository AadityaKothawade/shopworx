<template>
  <div style="height:100%">
    <v-row v-if="currentDate">
      <v-col cols="12" lg="12">
        <DowntimeByMachine />
      </v-col>
       <v-col cols="12" lg="12">
        <CycleTimeAnalysis />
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
