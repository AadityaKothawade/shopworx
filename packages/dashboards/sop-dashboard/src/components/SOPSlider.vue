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
          <div id="pdf" style="height: 100%;" v-if="sop.extension === 'pdf'" ref="layout">
            <object
              id="pdf_content"
              width="100%"
              height="100%"
              type="application/pdf"
              trusted="yes"
              application="yes"
              title="Assembly"
              :data="`${sop.url}#view=Fit&scrollbar=0&toolbar=0&navpanes=0`"
            />
          </div>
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
export default {
  name: 'SOPSlider',
  props: ['height', 'station', 'window'],
  data() {
    return {};
  },
  computed: {
    slide() {
      return this.window;
    },
  },
};
</script>
