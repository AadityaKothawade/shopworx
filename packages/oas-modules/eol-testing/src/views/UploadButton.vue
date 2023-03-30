<template>
    <div>
        <v-btn class="text-none" color="secondary" @click="handleFileImport(indexRef)">
            {{ $t('upload') }}
        </v-btn>
        <input type="file" class="d-none" :ref="indexRef" @change="onFileSelected">
    </div>
</template>

<script>
export default {
  name: 'upload-file-button',
  props: {
    indexRef: {
      type: String,
      default: 'No Input Need',
    },
  },
  methods: {
    handleFileImport(inputRef) {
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
    },
  },
};
</script>
