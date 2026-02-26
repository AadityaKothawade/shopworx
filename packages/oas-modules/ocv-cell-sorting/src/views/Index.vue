<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('machineName')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <ListProductionPlans></ListProductionPlans>
    </v-fade-transition>
  </v-container>
</template>

<script>
import ListProductionPlans from './OcvCellSortingList.vue';

export default {
  name: 'Index',
  components: {
    ListProductionPlans,
  },
};
</script>
