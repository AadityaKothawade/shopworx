<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    :close-on-click="false"
    :nudge-width="200"
    offset-x
    transition="slide-x-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn v-bind="attrs" v-on="on" class="text-none" text>
        <v-icon left>mdi-filter-variant</v-icon>
        Filters
      </v-btn>
    </template>

    <v-card>
      <v-card-text>
        <v-select
          :items="lines"
          v-model="selectedLine"
          label="Select line"
          @change="onLineChange"
        ></v-select>
        <v-text-field
          label="Downtime duration (greater than)"
          type="number"
          v-model.number="downtimeDuration"
          suffix="mins"
        ></v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn class="text-none" text @click="menu = false">Close</v-btn>
        <v-btn class="text-none" color="primary" text @click="save">Save</v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex';

export default {
  name: 'CuringFilters',
  data() {
    return {
      menu: false,
      selectedLine: '',
    };
  },
  computed: {
    ...mapState('curing', {
      line: 'line',
      duration: 'duration',
      lines: 'lines',
    }),
    downtimeDuration: {
      get() {
        return this.duration;
      },
      set(value) {
        this.setDuration(value);
      },
    },
  },
  watch: {
    menu(val) {
      if (val) {
        this.selectedLine = this.line;
        this.downtimeDuration = this.duration;
      }
    },
  },
  methods: {
    ...mapActions('curing', ['fetchCuringPlans']),
    ...mapMutations('curing', ['setLine', 'setDuration']),
    onLineChange() {
      this.$emit('line-change', this.selectedLine);
    },
    save() {
      this.setLine(this.selectedLine);
      this.setDuration(this.downtimeDuration);
      this.fetchCuringPlans();
      this.menu = false;
    },
  },
};
</script>
