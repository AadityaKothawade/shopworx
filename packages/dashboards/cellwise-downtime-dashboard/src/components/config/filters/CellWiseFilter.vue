<template>
  <div>
    <div class="subtitle-2 font-weight-medium text-uppercase mb-3">Cell Wise</div>
    <v-select
      v-model="cell"
      :items="cells"
      label="Select Cell"
      outlined
      dense
      clearable
      hide-details
      no-data-text="No data available"
    ></v-select>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex';

export default {
  name: 'CellWiseFilter',
  data() {
    return {
      cell: this.$route.query.selectedcell || '',
    };
  },
  computed: {
    ...mapState('cellwiseDowntimeDashboard', ['machines']),

    cells() {
      // 1. Diagnostic Log: What is the store actually giving us?
      // console.log('[CellWiseFilter] 1. Machines from Vuex:', this.machines);

      if (!this.machines || !Array.isArray(this.machines) || this.machines.length === 0) {
        // console.warn('[CellWiseFilter] ERROR: No machines found in the Vuex store!');
        return [];
      }

      // 2. Extract the cells
      const allCells = this.machines
        .map((m) => m.machinecell)
        .filter((c) => c && c.trim() !== '');

      // 3. Diagnostic Log: Did we find any cells?
      // console.log('[CellWiseFilter] 2. Raw extracted cells:', allCells);

      const uniqueCells = [...new Set(allCells)].sort();
      // console.log('[CellWiseFilter] 3. Final Unique Cells for dropdown:', uniqueCells);

      return uniqueCells;
    },
  },
  methods: {
    ...mapMutations('cellwiseDowntimeDashboard', ['setSelectedCell']),
  },
  watch: {
    cell(val) {
      const query = { ...this.$route.query };

      if (val) {
        query.selectedcell = val;
      } else {
        delete query.selectedcell;
      }

      this.setSelectedCell(val);
      this.$router.push({ query }).catch(() => {});
    },
  },
};
</script>
