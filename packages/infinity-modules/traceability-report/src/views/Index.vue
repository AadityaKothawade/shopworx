<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Traceability Report
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <traceability></traceability>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import Traceability from './Traceability.vue';

export default {
  name: 'Index',
  components: {
    Traceability,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('traceabilityReport', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('traceabilityReport', ['fetchPlans']),
    ...mapMutations('traceabilityReport', []),
  },
  watch: {},
};
</script>
