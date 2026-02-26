<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblyModuleLinking')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackModulelinking></BatteryPackModulelinking>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackModulelinking from './BatteryPackModulelinking.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackModulelinking,
  },
};
</script>
