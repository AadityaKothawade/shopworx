<template>
  <v-tooltip top>
    <template #activator="{ on, attrs }">
      <icon-button
        class="ml-2"
        v-bind="{...attrs, ...$attrs}"
        v-on="on"
      >
        <v-icon>mdi-upload-outline</v-icon>
      </icon-button>
    </template>
    <span>{{ $t('helper.upload') }}</span>
  </v-tooltip>
</template>

<script>
import IconButton from '../IconButton.vue';

export default {
  name: 'UploadButton',
  components: {
    IconButton,
  },
};
</script>
