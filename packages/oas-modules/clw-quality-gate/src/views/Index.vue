<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('clwQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <CLWQualityGate></CLWQualityGate>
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
