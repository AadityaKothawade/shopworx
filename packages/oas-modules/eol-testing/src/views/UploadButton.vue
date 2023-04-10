<template>
    <div>
        <v-btn class="text-none" color="secondary"
        @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ $t('upload') }}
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
  },
  methods: {
    handleButtonClick(inputRef) {
      const element = this.$refs[inputRef];
      element.click();
    },
    onFileSelected(f) {
      const file = f.target.files[0];
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = (e) => this.convertCSVtoJSON(e.target.result);
    },
    convertCSVtoJSON(input) {
      const lines = input.split('\n');
      const header = lines[0].split(',');
      const output = lines.slice(1).map((line) => {
        const fields = line.split(',');
        return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
      });
      console.log(output);
      this.handleFileImport(this.indexRef, output);
    },
  },
};
</script>
