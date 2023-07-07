<template>
  <v-select
    dense
    outlined
    :label="$t('sopView.file')"
    v-model="selectedFile"
    :items="sops"
    item-text="originalFilename"
    item-value="downloadlink"
    prepend-inner-icon="mdi-crosshairs"
    :loading="loading"
    return-object
    :key="uuid"
    :disabled="loading"
  ></v-select>
</template>

<script>
import {
  mapState,
  mapMutations,
  mapActions,
} from 'vuex';

export default {
  name: 'FileSelection',
  data() {
    return {
      sops: [],
      loading: false,
      uuid: 'sdf',
    };
  },
  computed: {
    ...mapState('sop', [
      'file', 'files', 'module',
      'type', 'machine', 'part',
      'filetype', 'sop',
    ]),
    selectedFile: {
      get() {
        return this.file;
      },
      set(file) {
        this.setSOP(file);
      },
    },
  },
  mounted() {
    this.fetchFileList();
  },
  methods: {
    ...mapMutations('sop', ['setSOP']),
    ...mapActions('sop', ['fetchSOPs']),
    async fetchFileList() {
      this.loading = true;
      let query = `?query=type=="${this.type}"%26%26module=="${this.module}"`;
      if (this.machine) {
        // eslint-disable-next-line
        query += `%26%26machinename=="${this.machine}"`;
      }
      if (this.part) {
        // eslint-disable-next-line
        query += `%26%26partname=="${this.part}"`;
      }
      query += `%26%26extension=="${this.filetype}"`;
      const data = await this.fetchSOPs(query);
      if (data) {
        this.sops = data;
      } else {
        this.sops = [];
      }
      this.loading = false;
    },
  },
  watch: {
    filetype(val) {
      this.uuid = val;
      this.setSOP(null);
      this.fetchFileList();
    },
  },
  beforeDestroy() {
    this.setSOP(null);
  },
};
</script>
