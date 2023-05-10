<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('plwQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <battery-module-quality-gate></battery-module-quality-gate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import CLWQualityGate from './CLWQualityGate.vue';

export default {
  name: 'Index',
  components: {
    CLWQualityGate,
  },
  data() {
    return {
    };
  },
};
</script>
