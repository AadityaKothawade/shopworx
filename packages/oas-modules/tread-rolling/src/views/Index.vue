<template>
  <v-container fluid style="height: calc(100vh - 100px)">
    <portal to="app-header">
      <template v-if="!id">
        Tread Rolling ({{ machine }})
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchQueueData"
            >
              <v-icon>mdi-refresh</v-icon>
            </v-btn>
          </template>
          Click to refresh
        </v-tooltip>
        <v-btn
          text
          class="text-none px-0 mr-2"
          disabled
        >
          Last refreshed at: {{ lastRefreshedAt }}
        </v-btn>
        <tread-filters />
      </template>
      <template v-else>
        {{ $route.name === 'inflation' ? 'Inflation' : 'Deflation' }}
        <v-btn
          depressed
          class="text-none ml-2"
          @click="$router.push({ name: 'treadRolling' })"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          Home
        </v-btn>
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <router-view v-if="!fetching" />
      <div v-else>Fetching...</div>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import TreadFilters from '../components/TreadFilters.vue';

export default {
  name: 'Index',
  components: {
    TreadFilters,
  },
  data() {
    return {
      fetching: false,
    };
  },
  async created() {
    this.fetching = true;
    await this.fetchShifts();
    await this.fetchMachines();
    const machine = localStorage.getItem('treadMachine');
    const time = localStorage.getItem('remainingTime');
    if (machine && this.machines.includes(machine)) {
      this.setMachine(machine);
    } else {
      this.setMachine(this.machines[0]);
    }
    if (time) {
      this.setTime(time);
    } else {
      this.setTime(45);
    }
    this.fetching = false;
  },
  computed: {
    ...mapState('treadRolling', [
      'loading',
      'lastRefreshedAt',
      'machines',
      'machine',
      'time',
    ]),
    id() {
      return this.$route.params.id;
    },
  },
  methods: {
    ...mapActions('treadRolling', ['fetchShifts', 'fetchMachines', 'fetchQueueData']),
    ...mapMutations('treadRolling', ['setMachine', 'setTime']),
  },
  watch: {
    machine() {
      localStorage.setItem('treadMachine', this.machine);
    },
    time() {
      localStorage.setItem('remainingTime', this.time);
    },
  },
};
</script>
