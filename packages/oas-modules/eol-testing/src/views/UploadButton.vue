<template>
    <div>
        <v-btn class="text-none" color="secondary"
        :disabled="!isEnable"
        @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ $t('upload') }}
        </v-btn>
        <input type="file" class="d-none" :ref="indexRef+'_upload_file_input'"
         @change="onFileSelected"  @click="resetFileUploader(indexRef+'_upload_file_input')">
    </div>
</template>

<script>
export default {
  name: 'upload-file-button',
  props: {
    indexRef: {
      type: String,
      default: '',
    },
    handleFileImport: {
      type: Function,
    },
    tabId: {
      type: String,
      default: '',
    },
    isEnable: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    handleButtonClick(inputRef) {
      const element = this.$refs[inputRef];
      element.click();
    },
    onFileSelected(uploadedFile) {
      this.handleFileImport(this.indexRef, uploadedFile, this.tabId);
    },
    resetFileUploader(inputRef) {
      const inputFile = this.$refs[inputRef];
      if (inputFile) {
        inputFile.value = '';
      }
    },
  },
};
</script>
