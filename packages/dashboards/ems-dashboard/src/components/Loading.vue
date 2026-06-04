<template>
  <v-container
    fluid
    fill-height
    class="pt-0"
  >
    <v-row
      align="center"
      justify="center"
    >
      <v-col cols="12" align="center">
        <v-progress-circular
          size="72"
          indeterminate
          color="white"
        />
      </v-col>
      <v-col cols="12" align="center">
        <span class="display-3" style="color: #fff;">
          Loading
        </span>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
export default {
  name: 'Loading',
};
</script>
