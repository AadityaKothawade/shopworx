<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('voltageIRTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <CellScanning></CellScanning>
    </v-fade-transition>
  </v-container>
</template>

<script>
import CellScanning from './VoltageIRTesting.vue';

export default {
  name: 'Index',
  components: {
    CellScanning,
  },
};
</script>
