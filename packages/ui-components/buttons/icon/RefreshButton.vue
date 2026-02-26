<template>
  <v-tooltip top>
    <template #activator="{ on, attrs }">
      <icon-button
        class="ml-2"
        v-bind="{...attrs, ...$attrs}"
        v-on="on"
        @click="$emit('on-refresh')"
      >
        <v-icon>mdi-refresh</v-icon>
      </icon-button>
    </template>
    <span>{{ $t('helper.refresh') }}</span>
  </v-tooltip>
</template>

<script>
import IconButton from '../IconButton.vue';

export default {
  name: 'RefreshButton',
  components: {
    IconButton,
  },
};
</script>
