<template>
  <v-tooltip top>
    <template #activator="{ on, attrs }">
      <icon-button
        class="ml-2"
        v-bind="{...attrs, ...$attrs}"
        v-on="on"
        disabled
      >
        <v-icon>mdi-archive-outline</v-icon>
      </icon-button>
    </template>
    <span>{{ $t('helper.archiveSelected') }}</span>
  </v-tooltip>
</template>

<script>
import IconButton from '../IconButton.vue';

export default {
  name: 'ArchiveButton',
  components: {
    IconButton,
  },
};
</script>
