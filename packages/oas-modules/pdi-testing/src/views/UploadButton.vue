<template>
    <div>
        <v-btn class="text-none" color="secondary"
        :disabled="!isEnable"
        @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ $t(`upload`) }}
        </v-btn>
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
    savePDIData: {
      type: Function,
    },
    canId: {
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
      this.handleFileImport(uploadedFile, this.canId);
    },
  },
};
</script>
