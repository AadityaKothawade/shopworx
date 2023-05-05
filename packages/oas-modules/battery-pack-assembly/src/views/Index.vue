<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblyStn1')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackAssembly></BatteryPackAssembly>
    </v-fade-transition>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';
import BatteryPackAssembly from './BatteryPackAssemblyStn-1.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackAssembly,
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
