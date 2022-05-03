<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`Camso Dashboard`) }}
    </portal>
    <div>
      <v-row>
        {{ machine }}
        <v-col cols="3" v-for="machine in machines" :key="machine.id">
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
      // runningPlans = false,
    };
  },
  async created() {
    // this.fetching = true;
    this.fetchMachinesData();
    console.log('ssss');
    this.fetchMachinePlansData();
    console.log('xxxx');
    this.fetchCuringPlans();
  },
  computed: {
    ...mapState('camsoDashboard', ['line', 'lines', 'selectedPlan', 'curingPlans', 'machines', 'machine']),
  },
  methods: {
    ...mapActions('camsoDashboard', ['fetchMachines', 'fetchMachinePlans', 'fetchCuringPlans']),
    ...mapMutations('camsoDashboard', ['setMachines', 'setSelectedPlan', 'setCuringPlans', 'setMachine']),
    async fetchMachinesData() {
      const data = await this.fetchMachines({ linename: this.line });
      console.log(data);
      // const machinename = data[0].machinename;
      // console.log('machinename', machinename);
    },
    async fetchMachinePlansData() {
      console.log(this.machine.machinename);
      await this.fetchMachinePlans({
        // machinename: this.machinename,
        machinename: this.machine.machinename,
        status: 'inProgress',
      });
      console.log('abccc');
    },
    watch: {
      line() {
        this.fetchMachinesData();
      },
      machine() {
        this.fetchMachinePlansData();
      },
    },
  },
};
</script>
