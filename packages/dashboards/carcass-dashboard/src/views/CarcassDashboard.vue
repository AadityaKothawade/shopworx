<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`Carcass Dashboard`) }}
    </portal>
    <div>
      <v-row>
        <v-col cols="3" v-for="(machine, n) in machines" :key="n">
          <cavity-card :machine="machine" />
        </v-col>
      </v-row>
    </div>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import CavityCard from '../components/CavityCard.vue';

export default {
  name: 'CarcassDashboard',
  components: {
    CavityCard,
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
    ...mapState('carcassDashboard', ['line', 'lines', 'cell', 'cells', 'selectedPlan', 'curingPlans']),
  },
  methods: {
    ...mapActions('carcassDashboard', ['fetchMachines', 'fetchMachinePlans', 'fetchCarcassPlans']),
    ...mapMutations('carcassDashboard', ['setMachines', 'setSelectedPlan', 'setCarcassPlans', 'setMachine']),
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
