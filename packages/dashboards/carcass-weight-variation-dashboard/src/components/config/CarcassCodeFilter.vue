<template>
  <v-container>
    <v-autocomplete
    :items="parts"
    label="CARCASSCODE"
    v-model="selectedPart"
    @change="save"
  ></v-autocomplete>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'CarcassCodeFilter',
  data() {
    return {
      search: '',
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
