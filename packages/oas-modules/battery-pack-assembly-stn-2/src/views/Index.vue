<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblyStn2')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackAssembly></BatteryPackAssembly>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackAssembly from './BatteryPackAssemblyStn-2.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackAssembly,
  },
};
</script>
