<template>
  <v-tooltip top>
    <template #activator="{ on, attrs }">
      <icon-button
        class="ml-2"
        v-bind="{...attrs, ...$attrs}"
        v-on="on"
        @click="$emit('on-delete')"
      >
        <v-icon>mdi-delete-outline</v-icon>
      </icon-button>
    </template>
    <span>{{ $t('helper.deleteSelected') }}</span>
  </v-tooltip>
</template>

<script>
import IconButton from '../IconButton.vue';

export default {
  name: 'DeleteButton',
  components: {
    IconButton,
  },
};
</script>
