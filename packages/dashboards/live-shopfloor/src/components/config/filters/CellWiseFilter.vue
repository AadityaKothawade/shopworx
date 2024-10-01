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
import { mapState, mapMutations } from 'vuex';

const FIELD_NAME = 'machinecell';

export default {
  name: 'CellWiseFilter',
  computed: {
    ...mapState('shopfloor', ['cells', 'selectedCells']),
    queries() {
      return this.$route.query;
    },
    cell: {
      get() {
        return this.selectedCell;
      },
      set(cell) {
        this.setView(cell);
      },
    },
  },
  methods: {
    ...mapMutations('webApp', ['setFilter']),
    async setView(val) {
      this.setFilter({
        field: FIELD_NAME,
        value: {
          value: val,
          operation: 'includes',
        },
      });
    },
  },
};
</script>
<!-- packages/infinity-modules/production-planning/src/components/actions/addPartForm.vue -->
