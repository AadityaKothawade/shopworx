<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('eolQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <QualityGate></QualityGate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import QualityGate from './QualityGate.vue';

export default {
  name: 'Index',
  components: {
    QualityGate,
  },
  data() {
    return {
    };
  },
};
</script>
