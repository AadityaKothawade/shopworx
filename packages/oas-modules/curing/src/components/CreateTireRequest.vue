<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="500px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        outlined
        v-on="on"
        v-bind="attrs"
        class="text-none white--text"
      >
        <v-icon left>mdi-plus</v-icon>
        Add
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        Add GT Request
        <v-btn icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text v-if="loading">
        Loading...
      </v-card-text>
      <v-card-text v-else>
        Request input
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'CreateTireRequest',
  data() {
    return {
      dialog: false,
      loading: false,
    };
  },
};
</script>
