<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Child Part Entry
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
import { mapState, mapMutations, mapActions } from 'vuex';
// import Plans from './Plans.vue';

export default {
  name: 'Index',
  components: {
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('child-part-entry', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('child-part-entry', ['fetchPlans']),
    ...mapMutations('child-part-entry', []),
  },
  watch: {},
};
</script>
