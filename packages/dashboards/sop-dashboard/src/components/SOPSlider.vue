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
          <img
            :src="sop"
            alt="layout"
            height="auto"
            class="sopimg"
            ref="layout"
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
