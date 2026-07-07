<template>
  <v-navigation-drawer
    app
    right
    clipped
    width="290"
    v-model="model"
  >
    <div class="mt-4 mx-3">
      <div class="subtitle-2 font-weight-bold mb-4">
        Filters
      </div>

      <!-- Machine Filter -->
      <v-select
        :value="filterMachine"
        :items="machineOptions"
        label="Machine"
        dense
        outlined
        class="mb-3"
        @change="setFilterMachine"
      />

      <!-- Part Filter -->
      <v-select
        :value="filterPart"
        :items="partOptions"
        label="Part"
        dense
        outlined
        class="mb-3"
        @change="setFilterPart"
      />

      <!-- Month Filter -->
      <v-select
        :value="filterMonth"
        :items="monthOptions"
        label="Month"
        dense
        outlined
        class="mb-3"
        @change="setFilterMonth"
      />

      <!-- Reset Filters -->
      <v-btn
        block
        outlined
        small
        color="primary"
        class="text-none"
        @click="resetFilters"
      >
        <v-icon left small>mdi-refresh</v-icon>
        Reset Filters
      </v-btn>
    </div>
  </v-navigation-drawer>
</template>

<script>
import { mapState, mapGetters, mapMutations } from 'vuex';

export default {
  name: 'FilterDrawer',
  computed: {
    ...mapState('monthlyPlanning', [
      'drawer',
      'filterMachine',
      'filterPart',
      'filterMonth',
    ]),
    ...mapGetters('monthlyPlanning', [
      'machineOptions',
      'partOptions',
      'monthOptions',
    ]),
    model: {
      get() {
        return this.drawer;
      },
      set(val) {
        this.setDrawer(val);
      },
    },
  },
  methods: {
    ...mapMutations('monthlyPlanning', [
      'setDrawer',
      'setFilterMachine',
      'setFilterPart',
      'setFilterMonth',
    ]),
    resetFilters() {
      this.setFilterMachine('All');
      this.setFilterPart('All');
      this.setFilterMonth('All');
    },
  },
};
</script>
