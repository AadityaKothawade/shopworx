<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryModuleQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <battery-module-quality-gate></battery-module-quality-gate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryModuleQualityGate from './BatteryModuleQualityGate.vue';

export default {
  name: 'Index',
  components: {
    BatteryModuleQualityGate,
  },
};
</script>
