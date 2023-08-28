<template>
  <v-menu
    v-model="menu"
    :close-on-content-click="false"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
        v-on="on"
        dense
        outlined
        :label="label"
        readonly
        v-model="date"
        v-bind="attrs"
        append-icon="mdi-calendar"
      ></v-text-field>
    </template>
    <v-date-picker
      v-model="date"
      no-title
      @input="menu = false"
    ></v-date-picker>
  </v-menu>
</template>

<script>
export default {
  name: 'DateInput',
  props: {
    value: {
      type: String,
    },
    label: {
      type: String,
    },
  },
  data() {
    return {
      menu: false,
      today: new Date().toISOString().substr(0, 10),
    };
  },
  computed: {
    date: {
      get() {
        return this.value || this.today;
      },
      set(val) {
        this.$emit('input', val);
      },
    },
  },
};
</script>
