<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('eolTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <EOLtesting></EOLtesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import EOLtesting from './CellScanning.vue';

export default {
  name: 'Index',
  components: {
    EOLtesting,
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
