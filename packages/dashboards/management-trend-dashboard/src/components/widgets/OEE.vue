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
        M78 OEE - September 2022
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex justify-space-between">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Utilization
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              98.32%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >Efficiency</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ff0000;`"
              class="font-weight-bold"
            >
              82.77%
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
            Quality
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              80.49%
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >Yield</div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              90.22%
            </div>
          </div>
        </div>
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            class="text-center"
          >
            OEE
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="76.35"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
          <span class="font-weight-medium" style="color: #fff;">76.35%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'OEE',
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
