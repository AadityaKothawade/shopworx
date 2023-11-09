<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ selectedSubAsset }}
        <v-tooltip bottom>
          <template #activator="{ on, attrs }">
            <v-btn
              icon
              v-on="on"
              v-bind="attrs"
              :disabled="loading"
              @click="fetchPlans({
                key: assetKey,
                value: selectedAsset,
                stage: selectedSubAsset,
              })"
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
    </portal>
    <v-fade-transition mode="out-in">
      <router-view/>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'Index',
  data() {
    return {
      loading: false,
    };
  },
  async created() {
    this.loading = true;
    await Promise.all([
      this.getBusinessTime(),
    ]);
    this.loading = false;
  },
  computed: {
    id() {
      return this.$route.name;
    },
    ...mapState('productiondelux', ['lastRefreshedAt']),
    ...mapState('helper', ['selectedAsset', 'assetKey', 'selectedSubAsset']),
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('productiondelux', ['fetchPlans']),

  },
};
</script>
