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

const STORAGE_KEY = 'cellwiseQuality_selectedCell';

export default {
  name: 'CellWiseFilter',
  data() {
    return {
      cell: this.$route.query.selectedcell || '',
    };
  },
  computed: {
    ...mapState('cellwiseQualityDashboard', ['machines']),

    cells() {
      if (!this.machines || !Array.isArray(this.machines) || this.machines.length === 0) {
        return [];
      }

      // Extract the cells
      const allCells = this.machines
        .map((m) => m.machinecell)
        .filter((c) => c && c.trim() !== '');

      const uniqueCells = [...new Set(allCells)].sort();

      return uniqueCells;
    },
  },
  methods: {
    ...mapMutations('cellwiseQualityDashboard', ['setSelectedCell']),
  },
  watch: {
    cells: {
      immediate: true,
      handler(newCells) {
        if (newCells && newCells.length > 0) {
          const storedCell = localStorage.getItem(STORAGE_KEY);
          if (storedCell && newCells.includes(storedCell)) {
            if (this.cell !== storedCell) {
              this.cell = storedCell;
            }
          } else {
            const [firstCell] = newCells;
            if (this.cell !== firstCell[0]) {
              this.cell = firstCell;
            }
            localStorage.setItem(STORAGE_KEY, firstCell[0]);
          }
        }
      },
    },
    cell(val) {
      if (val) {
        localStorage.setItem(STORAGE_KEY, val);
      }

      const query = { ...this.$route.query };

      if (val) {
        query.selectedcell = val;
      } else {
        delete query.selectedcell;
      }

      this.setSelectedCell(val);

      if (this.$route.query.selectedcell !== val) {
        this.$router.push({ query }).catch(() => {});
      }
    },
  },
};
</script>

<!-- <template>
  <div>
    <div>CELL WISE</div>
    <v-select
      outlined
      label="Select Cell"
      clearable
      v-model="cell"
      :items="cells"
      class="basic mt-2"
    >
    </v-select>
  </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'CellWiseFilter',
  computed: {
    ...mapState('cellwiseQualityDashboard', ['cells']),

    cell: {
      get() {
        return this.$route.query.selectedcell || null;
      },
      set(val) {
        const query = { ...this.$route.query };
        if (val) {
          query.selectedcell = val;
        } else {
          delete query.selectedcell;
        }
        if (this.$route.query.selectedcell !== val) {
          this.$router.push({ query }).catch(() => {});
        }
      },
    },
  },
};
</script> -->
