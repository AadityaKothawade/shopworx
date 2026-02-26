<template>
  <v-container fluid style="height:100%" v-resize="onResize" ref="container">
      <SOPLoading v-if="loading"/>
      <span v-else>
        <span v-if="sop && fileurl">
          <v-flex v-if="filetype === 'pdf'">
            <pdf
              :src="fileurl"
              style="width: 100%; margin: 0 auto;"
              @loaded="loading = false"
              v-show="!loading"
              v-for="i in pdfPages"
              :key="i"
              :page="i"
            />
          </v-flex>
          <img
            :src="fileurl"
            alt="layout"
            height="auto"
            width="100%"
            class="sopimg"
            ref="layout"
            v-if="filetype === 'png'"
          />
          <video
            width="100%"
            :height="videoheight"
            v-if="filetype === 'mp4'"
            controls
            autoplay
            loop
          >
            <source :src="fileurl" type="video/mp4">
          </video>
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
import pdf from 'vue-pdf';
import SOPLoading from './SOPLoading.vue';
import NoRecords from './NoRecords.vue';

export default {
  name: 'FilePreview',
  components: {
    SOPLoading,
    NoRecords,
    pdf,
  },
  data() {
    return {
      fileurl: null,
      loading: false,
      videoheight: 100,
    };
  },
  computed: {
    ...mapState('sop', ['sop', 'filetype', 'pdfPages']),
  },
  methods: {
    ...mapActions('sop', ['getFile']),
    async fetchPreview(sop) {
      this.fileurl = null;
      this.loading = true;
      if (sop) {
        this.fileurl = await this.getFile(sop.downloadlink);
        // this.fileurl.promise.then((file) => {
        //   this.numPages = file.numPages;
        // });
      }
      this.loading = false;
    },
    onResize() {
      const winHeight = window.innerHeight;
      this.videoheight = winHeight - 148;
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
