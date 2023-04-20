<template>
    <div>
        <v-btn class="text-none" :color="btnColor"
        @click="handleButtonClick(indexRef+'_upload_file_input')">
            {{ $t(`${btnName}`) }}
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
    handleButtonClick() {
      this.savePDIData();
    },
  },
};
</script>
