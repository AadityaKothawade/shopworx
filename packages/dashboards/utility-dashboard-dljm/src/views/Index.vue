<template>
  <div style="height: 100%">
    <template>
      <!-- <config-drawer /> -->
      <drawer />
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
// import ConfigDrawer from '../components/ConfigDrawer.vue';
import drawer from '../components/ConfigDrawer.vue';

export default {
  name: 'Index',
  components: {
    // ConfigDrawer,
    drawer,
  },
  data() {
    return {};
  },
};
</script>
