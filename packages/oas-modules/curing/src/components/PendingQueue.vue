<template>
  <v-card flat dark>
    <v-card-title> Tires to be produced </v-card-title>
    <v-card-text> Queue </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'PendingQueue',
  props: ['plan'],
};
</script>
