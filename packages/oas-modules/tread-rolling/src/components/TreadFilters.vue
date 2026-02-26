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
          :items="machines"
          v-model="selectedMachine"
          label="Select machine"
        ></v-select>
        <v-text-field
          label="Remaining time"
          type="number"
          v-model.number="duration"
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
  name: 'TreadFilters',
  data() {
    return {
      menu: false,
      selectedMachine: '',
      duration: 0,
    };
  },
  computed: {
    ...mapState('treadRolling', ['machine', 'time', 'machines']),
  },
  watch: {
    menu(val) {
      if (val) {
        this.selectedMachine = this.machine;
        this.duration = this.time;
      }
    },
  },
  methods: {
    ...mapActions('treadRolling', ['fetchQueueData']),
    ...mapMutations('treadRolling', ['setMachine', 'setTime']),
    save() {
      this.setMachine(this.selectedMachine);
      this.setTime(this.duration);
      this.fetchQueueData();
      this.menu = false;
    },
  },
};
</script>
