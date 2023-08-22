<template>
  <div v-if="station.sops.length">
    <v-window
      v-model="slide"
      style="height: 100%"
    >
      <v-window-item
        :key="sop.id"
        style="height: 100%"
        v-for="sop in station.sops"
      >
        <div :style="`height: ${((90/100) * height) - 20}px;`">
          <div
            id="pdf"
            style="height: 100%;"
            v-if="sop.extension === 'pdf' || sop.extension === 'PDF'" ref="layout"
          >
              <pdf
                :src="`${sop.url}`" style="width: 70%; height: 100%; margin: 0 auto;"
                :style="`height: ${((90/100) * height) - 20}px;`"
              >
            </pdf>
          </div>
          <video
            loop
            autoplay
            controls
            width="100%"
            :id="sop.url"
            :height="height - 60"
            v-if="sop.extension === 'mp4' || sop.extension === 'MP4'"
            :onloadeddata="playvideo(sop.url)"
          >
            <source :src="sop.url" type="video/mp4">
          </video>
          <img
            :src="sop.url"
            alt="layout"
            height="auto"
            class="sopimg"
            ref="layout"
            v-else
          />
        </div>
      </v-window-item>
    </v-window>
  </div>
  <div
    :style="`height: ${((90/100) * height) - 20}px;`"
    class="d-flex justify-center align-center headline"
    v-else
  >
    <span>No SOP's</span>
  </div>
</template>

<script>
import pdf from 'vue-pdf';

export default {
  name: 'SOPSlider',
  props: ['height', 'station', 'window'],
  data() {
    return {
      showvid: false,
    };
  },
  components: {
    pdf,
  },
  computed: {
    slide() {
      return this.window;
    },
  },
  methods: {
    playvideo(id) {
      this.$nextTick(() => {
        const vid = document.getElementById(id);
        vid.play();
      });
    },
  },
};
</script>
