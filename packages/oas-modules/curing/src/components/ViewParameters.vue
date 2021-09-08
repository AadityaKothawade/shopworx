<template>
  <v-dialog
    persistent
    scrollable
    v-model="dialog"
    max-width="700px"
    transition="dialog-transition"
  >
    <template #activator="{ on, attrs }">
      <v-btn
        outlined
        v-on="on"
        v-bind="attrs"
        class="text-none white--text"
      >
        View temperature specification
      </v-btn>
    </template>
    <v-card>
      <v-card-title class="title font-weight-regular justify-space-between">
        PID parameters
        <v-btn icon @click="dialog = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text v-if="loading">
        Loading...
      </v-card-text>
      <v-card-text v-else>
        Param table
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: 'ViewParameters',
  data() {
    return {
      dialog: false,
      loading: false,
    };
  },
};
</script>
