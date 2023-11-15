<template>
  <v-app>
   <HomeView />
  </v-app>
</template>

<script>
import HomeView from './HomeView.vue';

export default {
  components: {
    HomeView,
  },
};
window.HomeView = HomeView;
</script>
