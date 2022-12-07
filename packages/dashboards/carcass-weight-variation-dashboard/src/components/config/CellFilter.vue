<template>
  <v-container>
    <v-select
      :items="cells"
      label="CELL"
      v-model="selectedCell"
      @change="save"
    >
    </v-select>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'CellFilter',
  data() {
    return {
      menu: false,
      selectedCell: '',
    };
  },
  computed: {
    ...mapState('carcassWeightVariationDashboard', ['cell', 'cells', 'carcassPlans']),
  },
  mounted() {
    this.selectedCell = this.cell;
    this.setCell(this.selectedCell);
  },
  watch: {
    menu(val) {
      if (val) {
        this.selectedCell = this.cell;
        this.fetchMachinePlans();
      }
    },
  },
  methods: {
    ...mapActions('carcassWeightVariationDashboard', ['fetchCarcassPlans', 'fetchMachinePlans', 'fetchCells']),
    ...mapMutations('carcassWeightVariationDashboard', ['setCell', 'setCarcassPlans']),
    save() {
      this.setCell(this.selectedCell);
      this.menu = false;
    },
  },
};
</script>
