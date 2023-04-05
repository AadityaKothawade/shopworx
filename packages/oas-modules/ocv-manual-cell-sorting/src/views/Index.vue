<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ $t('OCVManualCellSorting') }}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <OCVManualCellSorting></OCVManualCellSorting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import OCVManualCellSorting from './OCVManualCellSorting.vue';

export default {
  name: 'Index',
  components: {
    OCVManualCellSorting,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('ocvManualCellSorting', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('ocvManualCellSorting', ['fetchPlans']),
    ...mapMutations('ocvManualCellSorting', []),
  },
  watch: {},
};
</script>
