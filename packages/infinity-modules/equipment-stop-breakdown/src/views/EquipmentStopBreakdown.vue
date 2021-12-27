<template>
  <div class="h-full">
    <portal to="app-header">
      <span>Equipment Stop &#38; Breakdown Analysis</span>
    </portal>
    <v-container fluid>
    </v-container>
  </div>
</template>

<script>
export default {
  name: 'EquipmentStopBreakdown',
  data() {
    return {};
  },
  created() {
    this.fetchLines();
  },
  computed: {
  },
  methods: {
  },
};
</script>
<style lang="scss">
</style>
