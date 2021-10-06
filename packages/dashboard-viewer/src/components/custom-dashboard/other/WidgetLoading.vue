<template>
  <v-container fill-height :style="`padding-bottom: calc(${scale} * 3.4rem)`">
    <v-row
      align="center"
      justify="center"
    >
      <v-col cols="12" align="center">
        <v-progress-circular
          indeterminate
          color="primary"
          :size="60 * scale"
        ></v-progress-circular>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>

export default {
  name: 'widget-loading',
  props: ['scale'],
};
</script>
