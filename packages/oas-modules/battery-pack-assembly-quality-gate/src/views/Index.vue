<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblyQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <battery-pack-assembly-quality-gate></battery-pack-assembly-quality-gate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackAssemblyQualityGate from './BatteryPackAssemblyQualityGate.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackAssemblyQualityGate,
  },
};
</script>
