<template>
    <div>
      <input type="file" @change="handleFileChange" />
      <button @click="uploadLogo">Upload Logo</button>
    </div>
  </template>
<script>
import { mapState, mapActions } from 'vuex';

export default {
  data() {
    return {
      selectedFile: null,
    };
  },
  computed: {
    ...mapState('user', ['me']),
  },
  methods: {
    ...mapActions('customerLogoUpload', ['postFileData']),
    handleFileChange(event) {
      this.selectedFile = event.target.files;
      this.uploadLogo();
    },
    uploadLogo() {
      if (this.selectedFile) {
        // debugger;
        const { siteName, id } = this.me.site[0];
        const fileName = `${siteName}-${id}-${new Date().getTime()}`;
        const param = this.selectedFile[0].name.split('.');
        const formData = new FormData();
        // const temp = this.selectedFile.type.split('/');
        // const content = contentEnum[temp[0]] || 'this.selectedFile';
        formData.append(fileName, this.selectedFile);
        const filePayload = {
          formData,
          filename: fileName,
          fileextension: param[param.length - 1].toLowerCase(),
          // itemData: elementData,
          filetype: 'image',
          // assetid: this.assetId,
          filecontent: 'image',
        };
        this.postFileData({ fileName, filePayload });
      }
    },
  },
};
</script>
