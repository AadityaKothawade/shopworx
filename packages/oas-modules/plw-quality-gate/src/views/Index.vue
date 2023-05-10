<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        {{$t('plwQualityGate')}}
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <PlwQualityGate></PlwQualityGate>
    </v-fade-transition>
  </v-container>
</template>

<script>
import PlwQualityGate from './PlwQualityGate.vue';

export default {
  name: 'Index',
  components: {
    BatteryModuleQualityGate,
  },
  data() {
    return {
    };
  },
};
</script>
