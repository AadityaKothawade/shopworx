<template>
  <v-row justify="center">
    <v-dialog
        v-model="isDialog"
        persistent
        max-width="25%">
    <v-card>
      <v-card-title class="text-h5">{{ title }}</v-card-title>
      <v-card-text>{{ message }}</v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          color="secondary"
          class="text-none"
          @click="isDialog = false">
          {{ btnText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
  </v-row>
</template>

<script>
export default {
  name: 'custome_dialog',
  props: {
    title: String,
    message: String,
    dialog: Boolean,
    btnText: String,
  },
  data() {
    return {
      isDialog: false,
    };
  },
  created() {
    this.isDialog = this.dialog;
  },
};
</script>
