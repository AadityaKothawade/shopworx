<template>
  <v-container fluid style="height:100%">
      <SOPLoading v-if="loading"/>
      <span v-else>
        <span v-if="sop && fileurl">
          <img
            :src="fileurl"
            alt="layout"
            height="auto"
            width="100%"
            class="sopimg"
            ref="layout"
          />
        </span>
        <NoRecords v-else/>
      </span>
  </v-container>
</template>

<script>
import {
  mapState,
  mapActions,
} from 'vuex';
import SOPLoading from './SOPLoading.vue';
import NoRecords from './NoRecords.vue';

export default {
  name: 'FilePreview',
  components: {
    SOPLoading,
    NoRecords,
  },
  data() {
    return {
      fileurl: null,
      loading: false,
    };
  },
  computed: {
    ...mapState('sop', ['sop', 'filetype']),
  },
  methods: {
    ...mapActions('sop', ['getFile']),
    async fetchPreview(downloadlink) {
      this.fileurl = null;
      this.loading = true;
      if (downloadlink) {
        this.fileurl = await this.getFile(downloadlink);
      }
      this.loading = false;
    },
  },
  watch: {
    filetype() {
      this.fileurl = null;
    },
    sop(val) {
      this.fetchPreview(val);
    },
  },
};
</script>
