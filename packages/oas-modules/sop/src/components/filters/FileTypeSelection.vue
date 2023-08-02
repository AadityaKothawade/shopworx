<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.fileType')"
    v-model="selectedFileType"
    :items="filetypes"
    prepend-inner-icon="mdi-crosshairs"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
} from 'vuex';

export default {
  name: 'FileTypeSelection',
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('sop', ['filetypes', 'filetype']),
    selectedFileType: {
      get() {
        return this.filetype;
      },
      set(val) {
        this.setFileType(val);
      },
    },
  },
  watch: {
    selectedFileType(val) {
      localStorage.setItem('filetype', val);
    },
  },
  mounted() {
    this.selectedFileType = localStorage.getItem('filetype');
  },
  methods: {
    ...mapMutations('sop', ['setFileType']),
  },
  beforeDestroy() {
    this.setFileType(null);
  },
};
</script>
