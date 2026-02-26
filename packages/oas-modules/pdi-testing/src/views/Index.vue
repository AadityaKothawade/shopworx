<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('pdiTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <PDITesting></PDITesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import PDITesting from './PDITesting.vue';

export default {
  name: 'Index',
  components: {
    PDITesting,
  },
};
</script>
