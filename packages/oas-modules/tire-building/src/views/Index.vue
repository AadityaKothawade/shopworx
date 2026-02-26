<template>
  <v-container fluid style="height: calc(100vh - 100px)">
    <portal to="app-header">
      Tire Building
      <template v-if="!id">
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchCarcassPlans"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </template>
          Click to refresh
        </v-tooltip>
        <v-btn
          text
          class="text-none px-0"
          disabled
        >
          Last refreshed at: {{ lastRefreshedAt }}
        </v-btn>
        <building-filters v-on:line-change="onMachineChange"/>
      </template>
      <v-btn
        v-else
        depressed
        class="text-none ml-2"
        @click="$router.push({ name: 'tireBuilding' })"
      >
        <v-icon left>mdi-arrow-left</v-icon>
        Home
      </v-btn>
    </portal>
    <v-fade-transition mode="out-in">
      <router-view />
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import BuildingFilters from '../components/BuildingFilters.vue';

export default {
  name: 'Index',
  components: {
    BuildingFilters,
  },
  async created() {
    await this.fetchMachines();
    // parse
    if (localStorage.getItem('buildingMachines')) {
      const machine = JSON.parse(localStorage.getItem('buildingMachines'));
      if (machine && machine.length > 0) {
        this.setSelectedMachine(machine);
      } else {
        this.setSelectedMachine(this.machines);
      }
    }
  },
  computed: {
    ...mapState('tireBuilding', [
      'loading',
      'lastRefreshedAt',
      'machines',
      'selectedMachine',
    ]),
    id() {
      return this.$route.params.id;
    },
  },
  methods: {
    ...mapActions('tireBuilding', ['fetchShifts', 'fetchCarcassPlans', 'fetchMachines']),
    ...mapMutations('tireBuilding', ['setSelectedMachine']),
    onMachineChange(machine) {
      this.setSelectedMachine(machine);
    },
  },
  watch: {
    selectedMachine() {
      localStorage.setItem('buildingMachines', JSON.stringify(this.selectedMachine));
    },
  },
};
</script>
