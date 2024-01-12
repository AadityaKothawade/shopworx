<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('batteryPackAssemblyStn1')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackDispatch></BatteryPackDispatch>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackDispatch from './BatteryPackDispatchStn-1.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackDispatch,
  },
};
</script>
