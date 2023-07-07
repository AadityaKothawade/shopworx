<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Assembly Production
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchPlans({key: assetKey, value: selectedAsset}, 'assetKey')"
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
      <router-view/>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';
// import Plans from './Plans.vue';

export default {
  name: 'Index',
  components: {
  },
  computed: {
    ...mapState('assembly-production', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  async created() {
    const appId = localStorage.getItem('appId');
    this.getSchemaAndLabel(appId);
  },
  methods: {
    ...mapActions('assembly-production', ['fetchPlans']),
    ...mapActions('helper', ['getSchemaAndLabel']),
  },
  watch: {},
};
</script>
