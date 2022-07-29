<template>
  <v-container>
    <v-select
      :items="lines"
      label="LINE"
      v-model="selectedLine"
      @change="save"
    >
    </v-select>
  </v-container>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'LineFilter',
  data() {
    return {
      menu: false,
      selectedLine: '',
    };
  },
  computed: {
    ...mapState('camsoDashboard', ['line', 'lines', 'curingPlans']),
  },
  watch: {
    menu(val) {
      if (val) {
        this.selectedLine = this.line;
        this.fetchMachinePlans();
      }
    },
  },
  methods: {
    ...mapActions('camsoDashboard', ['fetchCuringPlans', 'fetchMachinePlans']),
    ...mapMutations('camsoDashboard', ['setLine', 'setCuringPlans']),
    save() {
      this.setLine(this.selectedLine);
      this.menu = false;
    },
  },
};
</script>
