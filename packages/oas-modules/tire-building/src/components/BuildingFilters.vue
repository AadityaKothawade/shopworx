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
        <v-autocomplete
          :items="machines"
          v-model="selectedMac"
          label="Select Machine"
          @change="onMachineChange"
          multiple
        ></v-autocomplete>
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
  name: 'BuildingFilters',
  data() {
    return {
      menu: false,
      // selectedMachine: [],
    };
  },
  computed: {
    ...mapState('tireBuilding', {
      machines: 'machines',
      selectedMachine: 'selectedMachine',
    }),
    selectedMac: {
      get() {
        return this.selectedMachine;
      },
      set(value) {
        this.setSelectedMachine(value);
      },
    },
  },
  methods: {
    ...mapActions('tireBuilding', ['fetchCarcassPlans']),
    ...mapMutations('tireBuilding', ['setMachine', 'setSelectedMachine']),
    onMachineChange() {
      this.$emit('machine-change', this.selectedMachine);
    },
    save() {
      // this.setSelectedMachine(this.selectedMachine);
      this.fetchCarcassPlans();
      this.menu = false;
    },
  },
};
</script>
