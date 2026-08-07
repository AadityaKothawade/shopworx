<template>
  <v-chip
    v-if="value"
    x-small
    class="font-weight-bold"
    color="warning"
    text-color="black"
    :title="title"
    label
  >
    {{ label }}
  </v-chip>
</template>

<script>
export default {
  name: 'MoldChangeBadge',
  props: {
    value: {
      type: Boolean,
      default: false,
    },
    label: {
      type: String,
      default: 'Mold Change',
    },
    title: {
      type: String,
      default: 'Mold change required',
    },
  },
};
</script>
