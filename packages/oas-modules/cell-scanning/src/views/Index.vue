<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ $t('cellScanning') }}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <CellScanning></CellScanning>
    </v-fade-transition>
  </v-container>
</template>

<script>
import CellScanning from './CellScanning.vue';

export default {
  name: 'Index',
  components: {
    CellScanning,
  },
};
</script>
