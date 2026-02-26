<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblystation3')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackAssembly></BatteryPackAssembly>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackAssembly from './BatteryPackAssemblyStn-1.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackAssembly,
  },
};
</script>
