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
import BatteryModuleAssembly from './BatteryModuleAssembly.vue';

export default {
  name: 'Index',
  components: {
    BatteryModuleAssembly,
  },
};
</script>
