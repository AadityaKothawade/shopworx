<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`Camso Dashboard`) }}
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
  name: 'CamsoDashboard',
  components: {
    CavityCard,
  },
  data() {
    return {
      machines: [],
    };
  },
  async created() {
    // this.fetching = true;
    await this.fetchMachinesData();
    // await this.fetchCuringPlans();
  },
  computed: {
    ...mapState('camsoDashboard', ['line', 'lines', 'selectedPlan', 'curingPlans', 'machine']),
  },
  methods: {
    ...mapActions('camsoDashboard', ['fetchMachines', 'fetchMachinePlans', 'fetchCuringPlans']),
    ...mapMutations('camsoDashboard', ['setMachines', 'setSelectedPlan', 'setCuringPlans', 'setMachine']),
    async fetchMachinesData() {
      this.machines = await this.fetchMachines({ linename: this.line });
      this.machines = await Promise.all(this.machines.map(async (m) => {
        const plan = await this.fetchMachinePlans({ machinename: m.machinename });
        return {
          ...m,
          plan,
        };
      }));
      console.log(this.machines);
    },
  },
  watch: {
    line() {
      this.fetchMachinesData();
    },
  },
};
</script>
