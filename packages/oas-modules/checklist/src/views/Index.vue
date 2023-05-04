<template>
  <v-container fluid>
    <portal to="app-header">
      <template>
        Checklist
      </template>
    </portal>
    <v-fade-transition mode="out-in">
      <checklist></checklist>
    </v-fade-transition>
  </v-container>
</template>

<script>
import Checklist from './Checklist.vue';

export default {
  name: 'Index',
  components: {
    Checklist,
  },
};
</script>
