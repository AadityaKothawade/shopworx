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
        <curing-filters v-on:line-change="onLineChange"/>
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
    const downtimeconfig = JSON.parse(localStorage.getItem('downtimeconfig'));
    if (line && this.lines.includes(line)) {
      this.setLine(line);
    } else {
      this.setLine(this.lines[0]);
    }
    if (!downtimeconfig) {
      const dtConfig = this.lines.map((element) => ({
        line: element,
        duration: 20,
      }));
      localStorage.setItem('downtimeconfig', JSON.stringify(dtConfig));
    }
    this.setDuration(this.getDowntimeDuration());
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
      this.$refs.view.init();
    },
    getDowntimeDuration() {
      const downtimeconfig = JSON.parse(localStorage.getItem('downtimeconfig'));
      const index = downtimeconfig.findIndex((obj) => obj.line === this.line);
      if (index !== -1) {
        return downtimeconfig[index].duration;
      }
      return 20;
    },
    updateDowntimeConfig() {
      const downtimeconfig = JSON.parse(localStorage.getItem('downtimeconfig'));
      const indexToUpdate = downtimeconfig.findIndex((obj) => obj.line === this.line);
      const duration = this.getDowntimeDuration();
      this.setDuration(duration);
      if (indexToUpdate !== -1) {
        downtimeconfig.forEach((obj, index) => {
          if (index === indexToUpdate) {
            obj.duration = duration;
            obj.active = true;
            this.setDuration(duration);
          } else {
            obj.active = false;
          }
        });
        localStorage.setItem('downtimeconfig', JSON.stringify(downtimeconfig));
      }
    },
    onLineChange(line) {
      this.setLine(line);
      const duration = this.getDowntimeDuration();
      this.setDuration(duration);
    },
  },
  watch: {
    line() {
      localStorage.setItem('curingLine', this.line);
      this.updateDowntimeConfig();
      this.$emit('line-changed', this.line);
    },
    duration() {
      this.updateDowntimeConfig();
    },
  },
};
</script>
