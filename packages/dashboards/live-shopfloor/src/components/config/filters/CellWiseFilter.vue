<template>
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
import { mapGetters, mapState, mapMutations } from 'vuex';

const FIELD_NAME = 'machinecell';

export default {
  name: 'CellWiseFilter',
  computed: {
    ...mapState('shopfloor', ['cells']),
    ...mapGetters('webApp', ['filters']),
    cell: {
      get() {
        const cellFilter = this.filters && this.filters[FIELD_NAME];
        return cellFilter ? cellFilter.value : null;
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
    this.setSelectedCell(this.cell);
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
    ...mapMutations('shopfloor', ['setSelectedCell']),
    setCellFilter(val) {
      this.setSelectedCell(val || null);
      this.setFilter({
        field: FIELD_NAME,
        value: {
          value: val || null,
          operation: 'eq',
        },
      });
    },
  },
};
</script>
