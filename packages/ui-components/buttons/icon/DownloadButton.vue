<template>
  <v-tooltip top>
    <template #activator="{ on, attrs }">
      <icon-button
        class="ml-2"
        v-bind="{...attrs, ...$attrs}"
        v-on="on"
        @click="$emit('on-download')"
      >
        <v-icon>mdi-download-outline</v-icon>
      </icon-button>
    </template>
    <span>{{ $t('helper.download') }}</span>
  </v-tooltip>
</template>

<script>
import IconButton from '../IconButton.vue';

export default {
  name: 'DownloadButton',
  components: {
    IconButton,
  },
};
</script>
