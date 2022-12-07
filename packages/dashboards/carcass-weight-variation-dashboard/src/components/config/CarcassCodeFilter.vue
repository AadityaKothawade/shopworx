<template>
  <v-container>
    <v-select
      :items="parts"
      label="Carcass Code"
      v-model="selectedPart"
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
      selectedPart: '',
    };
  },
  computed: {
    ...mapState('carcassWeightVariationDashboard', ['cell', 'cells', 'part', 'parts', 'carcassPlans']),
  },
  mounted() {
    this.selectedPart = this.part;
    this.setPart(this.selectedPart);
  },
  watch: {
    menu(val) {
      if (val) {
        this.selectedPart = this.part;
        this.fetchPart();
        this.fetchMachinePlans();
      }
    },
  },
  methods: {
    ...mapActions('carcassWeightVariationDashboard', ['fetchCarcassPlans', 'fetchMachinePlans', 'fetchPart', 'fetchCells']),
    ...mapMutations('carcassWeightVariationDashboard', ['setCell', 'setPart', 'setCarcassPlans']),
    save() {
      this.setPart(this.selectedPart);
      this.menu = false;
    },
  },
};
</script>
