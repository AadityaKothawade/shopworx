<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('concernBatteryList')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <ConcernList></ConcernList>
    </v-fade-transition>
  </v-container>
</template>

<script>
import ConcernList from './ConcernList.vue';

export default {
  name: 'Index',
  components: {
    ConcernList,
  },
};
</script>
