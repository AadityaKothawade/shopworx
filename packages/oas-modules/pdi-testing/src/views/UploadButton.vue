<template>
    <div>
        <v-btn class="text-none" :color="btnColor"
        @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ $t(`${btnName}`) }}
        </v-btn>
        <input type="file" class="d-none" :ref="indexRef+'_upload_file_input'"
         @change="onFileSelected">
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
    btnColor: {
      type: String,
      default: 'secondary',
    },
    btnName: {
      type: String,
      default: 'upload',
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
  },
};
</script>
