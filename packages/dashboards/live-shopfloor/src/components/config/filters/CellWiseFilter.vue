<template>
  <div>
    <div>CELL WISE</div>
    <!-- <v-select
      label="Select Cell"
      :items="cells"
    > -->
    <v-select
      outlined
      label="Select Cell"
      clearable
      v-model="cell"
      :items="cells"
      class="basic mt-2"
    >
      <!-- <template v-slot:prepend-item>
        <v-list-item ripple @click="selectAllCell">
          <v-list-item-action>
            <v-icon :color="selectedCells.length > 0 ? 'indigo darken-4' : ''">
              {{ partIcon }}
            </v-icon>
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title> Select All </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </template> -->
      <!-- <template v-slot:selection="{ item }">
        <span>
          <span>{{ item.partname }}</span>
        </span>
      </template> -->
    </v-select>
  </div>
</template>
<script>
import { mapState, mapActions, mapMutations } from 'vuex';

// const FIELD_NAME = 'machinestatus';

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
    // selectedAllCells() {
    //   console.log(this.selectedPart);
    //   return this.selectedCells.length === this.cells.length;
    // },
    // selectedSomeCells() {
    //   return this.selectedCells.length > 0 && !this.cells;
    // },
    // partIcon() {
    //   if (this.selectedAllCells) return 'mdi-close-box';
    //   if (this.selectedSomeCells) return 'mdi-minus-box';
    //   return 'mdi-checkbox-blank-outline';
    // },
  },
  methods: {
    ...mapActions('shopfloor', ['getMachines']),
    ...mapMutations('shopfloor', ['setSelectedCell']),
    async setView(cell) {
      const query = {
        ...this.queries,
        machinecell: cell,
      };
      this.$router.replace({ query }).catch(() => {});
      this.setSelectedCell(cell);
    },
    // selectAllCell(val) {
    //   this.$nextTick(() => {
    //     if (this.selectedAllCells) {
    //       this.selectedCells = [];
    //     } else {
    //       this.selectedCells = this.cells.slice();
    //     }
    //   });
    //   this.setFilter({
    //     field: FIELD_NAME,
    //     value: {
    //       value: val.map((s) => s.value),
    //       operation: 'includes',
    //     },
    //   });
    // },
  },
};
</script>
<!-- packages/infinity-modules/production-planning/src/components/actions/addPartForm.vue -->
