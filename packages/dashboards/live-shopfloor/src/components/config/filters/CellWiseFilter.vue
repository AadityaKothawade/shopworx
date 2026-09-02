<template>
  <div>
    <div>CELL WISE</div>
    <v-select
      outlined
      multiple
      label="Select Cell"
      clearable
      v-model="cell"
      :items="cellOptions"
      class="basic mt-2"
    >
      <template v-slot:selection="{ item, index }">
        <span v-if="index === 0">{{ item }}</span>
        <span
          v-if="index === 1"
          class="grey--text text-caption ml-1"
        >
          (+{{ cell.length - 1 }} others)
        </span>
      </template>
      <template v-slot:item="{ item, attrs, on }">
        <v-list-item
          v-bind="attrs"
          v-on="on"
        >
          <v-list-item-action>
            <v-checkbox
              :input-value="cell.includes(item)"
            />
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title>{{ item }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </template>
    </v-select>
  </div>
</template>
<script>
import { mapGetters, mapState, mapMutations } from 'vuex';

const FIELD_NAME = 'machinecell';
const ALL_CELLS = 'Select All';

export default {
  name: 'CellWiseFilter',
  computed: {
    ...mapState('shopfloor', ['cells']),
    ...mapGetters('webApp', ['filters']),
    cellOptions() {
      return [ALL_CELLS, ...this.cells];
    },
    cell: {
      get() {
        const cellFilter = this.filters && this.filters[FIELD_NAME];
        if (!cellFilter || !cellFilter.value || cellFilter.value === ALL_CELLS) {
          return [ALL_CELLS];
        }
        return Array.isArray(cellFilter.value) ? cellFilter.value : [cellFilter.value];
      },
      set(val) {
        this.setCellFilter(val);
      },
    },
    queries() {
      return this.$route.query;
    },
  },
  created() {
    this.setCellFilter(this.cell);
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
    ...mapMutations('shopfloor', ['setSelectedCell']),
    setCellFilter(val) {
      const cells = val || [];
      const hadAllSelected = this.cell.includes(ALL_CELLS);
      const selectedCells = cells.filter((cell) => cell !== ALL_CELLS);
      const shouldSelectAll = cells.includes(ALL_CELLS)
        && (!hadAllSelected || cells.length === 1);
      const filterValue = shouldSelectAll || !selectedCells.length
        ? ALL_CELLS
        : selectedCells;

      this.setSelectedCell(filterValue === ALL_CELLS ? null : selectedCells);
      this.setFilter({
        field: FIELD_NAME,
        value: {
          value: filterValue,
          operation: Array.isArray(filterValue) ? 'includes' : 'eq',
        },
      });
    },
  },
};
</script>
