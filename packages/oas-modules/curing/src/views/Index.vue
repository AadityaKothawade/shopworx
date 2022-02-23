<template>
  <v-container fluid>
    <portal to="app-header">
      <template v-if="!id">
        Cavity Status ({{ line }})
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchCuringPlans"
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
        <curing-filters />
      </template>
      <template v-else>
        Curing
        <v-btn
          depressed
          class="text-none ml-2"
          @click="$router.push({ name: 'curing' })"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          Home
        </v-btn>
        <v-btn
          depressed
          class="text-none ml-2"
          @click="fetchPlanDetails"
        >
          <v-icon left>mdi-refresh</v-icon>
          Refresh
        </v-btn>
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <router-view ref="view" v-if="!fetching" />
      <div v-else>Fetching...</div>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import CuringFilters from '../components/CuringFilters.vue';

export default {
  name: 'Index',
  components: {
    CuringFilters,
  },
  data() {
    return {
      fetching: false,
      submitted: false,
    };
  },
  async created() {
    this.fetching = true;
    await this.fetchShifts();
    await this.fetchLines();
    await this.fetchMolds();
    const line = localStorage.getItem('curingLine');
    const duration = localStorage.getItem('downtimeDuration');
    if (line && this.lines.includes(line)) {
      this.setLine(line);
    } else {
      this.setLine(this.lines[0]);
    }
    if (duration) {
      this.setDuration(duration);
    } else {
      this.setDuration(20);
    }
    this.fetching = false;
  },
  computed: {
    ...mapState('curing', [
      'loading',
      'lastRefreshedAt',
      'lines',
      'line',
      'duration',
    ]),
    id() {
      return this.$route.params.id;
    },
  },
  methods: {
    ...mapActions('curing', ['fetchShifts', 'fetchLines', 'fetchMolds', 'fetchCuringPlans']),
    ...mapMutations('curing', ['setLine', 'setDuration']),
    fetchPlanDetails() {
      console.log(this.$refs.view);
      this.$refs.view.init();
    },
  },
  watch: {
    line() {
      localStorage.setItem('curingLine', this.line);
    },
    duration() {
      localStorage.setItem('downtimeDuration', this.duration);
    },
  },
};
</script>
