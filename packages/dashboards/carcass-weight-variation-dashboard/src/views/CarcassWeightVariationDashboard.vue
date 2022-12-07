<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`Carcass Weight Variation Dashboard`) }}
    </portal>
    <div>
      <v-row>
        <v-col cols="3" v-for="(machine, n) in machines" :key="n">
        </v-col>
        <high-chart />
      </v-row>
    </div>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import HighChart from '../components/HighChart.vue';

export default {
  name: 'CarcassWeightVariationDashboard',
  components: {
    HighChart,
  },
  data() {
    return {
      machines: [],
    };
  },
  async created() {
    await this.fetchMachinesData();
  },
  computed: {
    ...mapState('carcassWeightVariationDashboard', ['line', 'lines', 'cell', 'cells', 'selectedPlan', 'curingPlans']),
  },
  methods: {
    ...mapActions('carcassWeightVariationDashboard', ['fetchMachines', 'fetchMachinePlans', 'fetchCarcassPlans']),
    ...mapMutations('carcassWeightVariationDashboard', ['setMachines', 'setSelectedPlan', 'setCarcassPlans', 'setMachine']),
    async fetchMachinesData() {
      this.machines = await this.fetchMachines({ cellname: this.cell });
      this.machines = await Promise.all(this.machines.map(async (m) => {
        const plan = await this.fetchMachinePlans({ machinename: m.machinename });
        return {
          ...m,
          plan,
        };
      }));
    },
  },
  watch: {
    cell() {
      this.fetchMachinesData();
    },
  },
};
</script>
