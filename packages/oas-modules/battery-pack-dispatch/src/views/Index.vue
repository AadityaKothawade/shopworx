<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('Battery Pack Dispatch')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <BatteryPackDispatch></BatteryPackDispatch>
    </v-fade-transition>
  </v-container>
</template>

<script>
import BatteryPackDispatch from './BatteryPackDispatch.vue';

export default {
  name: 'Index',
  components: {
    BatteryPackDispatch,
  },
};
</script>
