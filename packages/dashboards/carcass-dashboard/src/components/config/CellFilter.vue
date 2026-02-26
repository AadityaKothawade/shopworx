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
    ...mapState('carcassDashboard', ['cell', 'cells', 'carcassPlans']),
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
    ...mapActions('carcassDashboard', ['fetchCarcassPlans', 'fetchMachinePlans', 'fetchCells']),
    ...mapMutations('carcassDashboard', ['setCell', 'setCarcassPlans']),
    save() {
      this.setCell(this.selectedCell);
      this.menu = false;
    },
  },
};
</script>
