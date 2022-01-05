<template>
  <v-container fluid style="height:100%" id="app-container">
    <portal to="app-header">
      Process Visualizer
    </portal>
    <v-row>
      <filters />
    </v-row>
    <v-row>
      <process-data />
    </v-row>
  </v-container>
</template>

<script>
import { mapActions } from 'vuex';
import Filters from '../components/Filters.vue';
import ProcessData from '../components/ProcessData.vue';

export default {
  name: 'ProcessVisualizer',
  components: {
    Filters,
    ProcessData,
  },
  data() {
    return {
      loading: false,
    };
  },
  methods: {
    ...mapActions('processVisualizer', [
      'getLines',
    ]),
  },
  async created() {
    this.loading = true;
    await this.getLines();
    this.loading = false;
  },
};
</script>

<style>
.v-window__container {
  height: 100%;
}
</style>
