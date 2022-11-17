<template>
  <v-btn
    :color="$vuetify.theme.dark ? 'primary' : 'secondary'"
    v-bind="$attrs"
    v-on="$listeners"
  >
    <slot />
  </v-btn>
</template>

<script>
export default {
  name: 'PrimaryButton',
};
</script>
