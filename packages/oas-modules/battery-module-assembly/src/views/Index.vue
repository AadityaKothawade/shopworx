<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryModuleAssembly')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryModuleAssembly></BatteryModuleAssembly>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import BatteryModuleAssembly from './BatteryModuleAssembly.vue';

export default {
  name: 'Index',
  components: {
    BatteryModuleAssembly,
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
