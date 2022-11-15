<template>
  <v-btn
    icon
    tile
    width="36"
    height="36"
    outlined
    v-bind="$attrs"
    v-on="$listeners"
  >
    <slot />
  </v-btn>
</template>

<script>
export default {
  name: 'IconButton',
};
</script>
