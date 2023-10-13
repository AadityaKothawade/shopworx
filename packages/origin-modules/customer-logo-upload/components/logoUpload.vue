<template>
    <div>
      <input type="file" @change="handleFileChange" />
      <button @click="uploadLogo">Upload Logo</button>
    </div>
  </template>
<script>
export default {
  data() {
    return {
      selectedFile: null,
    };
  },
  methods: {
    handleFileChange(event) {
      this.selectedFile = event.target.files;
    },
    uploadLogo() {
      if (this.selectedFile) {
        this.$store.dispatch('uploadCustomerLogo', {
          siteId: this.siteId, // Get siteId from your component's data or props
          file: this.selectedFile,
        });
      }
    },
  },
};
</script>
