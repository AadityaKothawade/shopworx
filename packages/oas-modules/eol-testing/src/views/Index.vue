<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('eolTesting')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <EOLtesting></EOLtesting>
    </v-fade-transition>
  </v-container>
</template>

<script>
import EOLtesting from './EOLTesting.vue';

export default {
  name: 'Index',
  components: {
    EOLtesting,
  },
};
</script>
