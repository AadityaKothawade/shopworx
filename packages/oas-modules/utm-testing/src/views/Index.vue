<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('utmTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <UTMTesting></UTMTesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import UTMTesting from './UTMTesting.vue';

export default {
  name: 'Index',
  components: {
    UTMTesting,
  },
};
</script>
