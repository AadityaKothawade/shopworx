<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Checklist
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <checklist></checklist>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import Checklist from './Checklist.vue';

export default {
  name: 'Index',
  components: {
    Checklist,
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
