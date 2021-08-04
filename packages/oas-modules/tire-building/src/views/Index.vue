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
      </template>
      <v-btn
        v-else
        depressed
        class="text-none ml-2"
        @click="$router.push({ name: 'tireBuilding' })"
      >
        <v-icon left>mdi-arrow-left</v-icon>
        Back to carcass queue
      </v-btn>
    </portal>
    <v-fade-transition mode="out-in">
      <router-view />
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'Index',
  async created() {
    await this.fetchShifts();
  },
  computed: {
    ...mapState('tireBuilding', [
      'loading',
      'lastRefreshedAt',
    ]),
    id() {
      return this.$route.params.id;
    },
  },
  methods: {
    ...mapActions('tireBuilding', ['fetchShifts', 'fetchCarcassPlans']),
  },
};
</script>
