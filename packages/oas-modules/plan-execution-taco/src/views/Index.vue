<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Plan Execution
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="refershPlan()"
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
      </template>
      <!-- <template v-else>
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
      </template> -->
    </portal>
    <v-fade-transition mode="out-in">
      <plans></plans>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import Plans from './Plans.vue';

export default {
  name: 'Index',
  components: {
    Plans,
  },
  data() {
    return {
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
  },
  computed: {
    ...mapState('plan-execution-taco', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('plan-execution-taco', ['fetchPlans']),
    ...mapMutations('plan-execution-taco', []),
    async refershPlan() {
      this.fetchPlans({ key: 'machinename', value: this.machinename, linename: this.linename });
    },
  },
  watch: {},
};
</script>
