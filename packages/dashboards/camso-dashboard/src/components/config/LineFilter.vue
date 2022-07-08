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
  <!--<v-menu
    v-model="menu"
    :close-on-content-click="false"
    :close-on-click="false"
    :nudge-width="200"
    offset-x
    transition="slide-x-transition"
  >
    <template #activator="{ on,attrs }">
      <v-btn v-bind="attrs" v-on="on" class="text-none" text>
        LINE
      </v-btn>
    </template>

    <v-card>
      <v-card-text>
        <v-select
          :items='lines'
          v-model="selectedLine"
          label="Select line"
        ></v-select>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn class="text-none" text @click="menu = false">Close</v-btn>
        <v-btn class="text-none" color="primary" text @click="save">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-menu> -->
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
  created() {
    // this.fetchCuringPlans();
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
      // this.fetchCuringPlans();
      // this.fetchMachinePlans();
      this.menu = false;
    },
  },
};
</script>
