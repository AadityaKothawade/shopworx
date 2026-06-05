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
      if (!this.machines || !Array.isArray(this.machines) || this.machines.length === 0) {
        return [];
      }

      // 2. Extract the cells
      const allCells = this.machines
        .map((m) => m.machinecell)
        .filter((c) => c && c.trim() !== '');

      const uniqueCells = [...new Set(allCells)].sort();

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
