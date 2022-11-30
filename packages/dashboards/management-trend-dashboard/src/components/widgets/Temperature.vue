<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase"
  >
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        Temperature
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex h-full justify-space-between">
        <div
          style="width: 49%; border-right: 1px solid #BFC5CB;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 1 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              4.5
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 2 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              4.1
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Chiller Temp 3 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #ff0000;`"
            >
              8.4
            </div>
          </div>
        </div>
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Process Hall Temp 1 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              11.2
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Air Curtain Temp 2 (°C)</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              12.4
            </div>
          </div>
        </div>
        <!-- <div style="width: 50%">asdf</div> -->
        <!-- <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem);`">Plan Qty / Actual Qty</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              12000 / 9824
            </div>
          </div>
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem);`">Shift Actual</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold">6340</div>
          </div>
        </div> -->
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'Temperature',
  props: {
    machine: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {};
  },
  computed: {},
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
