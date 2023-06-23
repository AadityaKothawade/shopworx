<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('altTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <ALTTesting></ALTTesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import ALTTesting from './ALTTesting.vue';

export default {
  name: 'Index',
  components: {
    ALTTesting,
  },
};
</script>
