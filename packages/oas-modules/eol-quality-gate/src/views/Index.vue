<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('eolQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <EOLQualityGate></EOLQualityGate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import EOLQualityGate from './EOLQualityGate.vue';

export default {
  name: 'Index',
  components: {
    EOLQualityGate,
  },
  data() {
    return {
    };
  },
};
</script>
