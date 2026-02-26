<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{ $t('ocvManualCellSorting') }}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <OCVManualCellSorting></OCVManualCellSorting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import OCVManualCellSorting from './OCVManualCellSorting.vue';

export default {
  name: 'Index',
  components: {
    OCVManualCellSorting,
  },
};
</script>
