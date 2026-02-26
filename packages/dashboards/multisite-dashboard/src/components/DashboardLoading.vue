<template>
  <v-container fill-height>
    <v-row
      align="center"
      justify="center"
      :no-gutters="$vuetify.breakpoint.smAndDown"
    >
      <v-col cols="12" align="center">
        <v-progress-circular
          size="72"
          indeterminate
          color="primary"
        ></v-progress-circular>
      </v-col>
      <v-col cols="12" align="center">
        <span class="headline">
          If it cannot be measured, it cannot be managed.
        </span>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'MultisiteDashboardLoading',
};
</script>
