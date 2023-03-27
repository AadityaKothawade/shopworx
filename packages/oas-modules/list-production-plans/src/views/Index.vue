<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        OCV cell Sorting : Plan select
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <ListProductionPlans></ListProductionPlans>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import ListProductionPlans from './ListProductionPlans.vue';

export default {
  name: 'Index',
  components: {
    ListProductionPlans,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('checklist', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('checklist', ['fetchPlans']),
    ...mapMutations('checklist', []),
  },
  watch: {},
};
</script>
