<template>
  <v-app-bar
    flat
    dark
    height="54"
    color="#13253C"
  >
    <v-spacer></v-spacer>
    <v-row style="heigh: 100%;" no-gutters>
      <v-spacer></v-spacer>
      <v-col>
        <v-select
          dense
          hide-details
          :items="machines"
          v-model="selectedMachine"
          label=""
          class="mr-4"
          @change="$emit('select', {selectedMachine, date})"
        ></v-select>
      </v-col>
      <v-col>
        <v-menu
          v-model="menu2"
          :close-on-content-click="false"
          :nudge-right="40"
          transition="scale-transition"
          offset-y
          min-width="auto"
        >
          <template v-slot:activator="{ on, attrs }">
            <v-text-field
              v-model="date"
              label=""
              prepend-icon="mdi-calendar"
              readonly
              v-bind="attrs"
              v-on="on"
              dense
              hide-details
            ></v-text-field>
          </template>
          <v-date-picker
            v-model="date"
            @input="fetchData"
          ></v-date-picker>
        </v-menu>
      </v-col>
        <v-btn
          color="secondary"
          class="mx-1"
          @click="$emit('download', { date, selectedMachine })"
          small
        >
          <v-icon left>
            mdi-download-outline
          </v-icon>
            Download
          </v-btn>
    </v-row>
  </v-app-bar>
</template>

<script>
import { mapGetters, mapState } from 'vuex';

export default {
  name: 'ToolBar',
  data() {
    return {
      menu2: false,
      date: '2023-04-17',
      selectedMachine: '',
    };
  },
  computed: {
    ...mapState(['meterstandarddata']),
    ...mapGetters(['groupByMachine']),
    machines() {
      return Object.keys(this.groupByMachine);
    },
  },
  watch: {
  },
  mounted() {
    this.date = this.dateFormat();
    [this.selectedMachine] = this.machines;
    this.$emit('select', { selectedMachine: this.selectedMachine, date: this.date });
  },
  methods: {
    fetchData() {
      this.menu2 = false;
      this.$emit('select', { selectedMachine: this.selectedMachine, date: this.date });
    },
    dateFormat() {
      const date = new Date();
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);
      // 2023-04-17
      // eslint-disable-next-line prefer-template
      return year + '-' + month + '-' + day;
    },
  },
};
</script>
