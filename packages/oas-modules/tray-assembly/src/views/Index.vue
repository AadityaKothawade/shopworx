<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('trayAssembly')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <TrayAssembly></TrayAssembly>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import TrayAssembly from './trayAssembly.vue';

export default {
  name: 'Index',
  components: {
    TrayAssembly,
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
