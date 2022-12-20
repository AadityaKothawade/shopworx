<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`Carcass Weight Variation Dashboard`) }}
    </portal>
    <div>
      <v-row>
        <high-chart />
      </v-row>
    </div>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import HighChart from '../components/HighChart.vue';

export default {
  name: 'CarcassWeightVariationDashboard',
  components: {
    HighChart,
  },
  data() {
    return {
    };
  },
  async created() {
    await this.getServerTime();
    await this.getBusinessTime();
    // this.fetchCarcassPlans();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
    await this.fetchReportData();
  },
  computed: {
    ...mapState('carcassWeightVariationDashboard', ['shifts', 'line', 'lines', 'cell', 'cells', 'part', 'parts', 'selectedPlan', 'selectedPart']),
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('carcassWeightVariationDashboard', ['fetchMachines', 'fetchMachinePlans', 'fetchCarcassReport', 'filterReportData', 'fetchCarcassPlans', 'getServerTime', 'fetchPart']),
    ...mapMutations('carcassWeightVariationDashboard', ['setMachines', 'setSelectedPlan', 'setCarcassPlans', 'setShifts', 'setMachine']),
    async fetchReportData() {
      await this.fetchCarcassReport(this.part);
    },
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
    part() {
      this.filterReportData(this.part);
    },
  },
};
</script>
