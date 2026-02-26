<template>
  <v-tooltip bottom>
    <template #activator="{ on, attrs }">
      <v-avatar
        size="16"
        class="mb-1"
        v-bind="attrs"
        v-on="on"
        :color="status == 'Fail' ? 'red' : 'green'"
      ></v-avatar>
    </template>
    {{ status }}
  </v-tooltip>
</template>

<script>
export default {
  name: 'TaskStatusTemplate',
  props: {
    status: String,
  },
};
</script>
