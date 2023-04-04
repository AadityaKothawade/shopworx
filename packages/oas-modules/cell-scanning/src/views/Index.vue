<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ $t('cellScanning') }}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <CellScanning></CellScanning>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import CellScanning from './CellScanning.vue';

export default {
  name: 'Index',
  components: {
    CellScanning,
  },
  data() {
    return {
    };
  },
  computed: {
    ...mapState('cellScanning', ['lastRefreshedAt', 'loading']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
  },
  methods: {
    ...mapActions('cellScanning', ['fetchPlans']),
    ...mapMutations('cellScanning', []),
  },
  watch: {},
};
</script>
