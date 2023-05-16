<template>
    <div>
        <v-btn class="text-none" color="secondary" style="width: 100%;"
          @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ btnName }}
        </v-btn>
        <input v-if="indexRef < 3" type="file" class="d-none" :ref="indexRef+'_upload_file_input'"
          accept=".csv"
          @change="onFileSelected"  @click="resetFileUploader(indexRef+'_upload_file_input')">
        <input v-else type="file" class="d-none" :ref="indexRef+'_upload_file_input'"
          accept=".pdf"
          @change="onFileSelected"  @click="resetFileUploader(indexRef+'_upload_file_input')">
    </div>
</template>

<script>
export default {
  name: 'upload-file-button',
  props: {
    indexRef: {
      type: Number,
      default: 0,
    },
    btnName: {
      type: String,
      default: '',
    },
    handleFileImport: {
      type: Function,
    },
  },
  methods: {
    handleButtonClick(inputRef) {
      const element = this.$refs[inputRef];
      element.click();
    },
    onFileSelected(uploadedFile) {
      this.handleFileImport(this.indexRef, uploadedFile);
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
