<template>
  <v-app-bar
    flat
    dark
    color="primary"
  >
    <img
      src="../assets/shopworx-dark.png"
      contain
      alt="logo"
      height="36"
    />
    <v-toolbar-title
      class="headline font-weight-medium ml-4"
    >
      CELL 1 DASHBOARD
    </v-toolbar-title>
    <v-spacer></v-spacer>
    <span class="headline font-weight-medium">
      25 Feb 2023 | 14:32
    </span>
  </v-app-bar>
</template>

<script>
export default {
  name: 'CoreHeader',
};
</script>
