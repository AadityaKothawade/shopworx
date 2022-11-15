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
        Through Put / Yield
      </span>
    </v-card-title>
    <v-card-text
      style="line-height: normal;"
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div class="d-flex justify-space-between">
        <div
          class="d-flex flex-column justify-space-between"
          style="width: 49%;"
        >
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Throughput (KG/HR)
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              1234
            </div>
          </div>
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Birds / HR
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem); color: #fff;`"
              class="font-weight-bold"
            >
              980
            </div>
          </div>
        </div>
        <div style="width: 49%;" class="text-center">
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            class="text-center"
          >
            Yield % (Last Batch)
          </div>
          <v-progress-circular
            :size="99 * scale"
            :value="84.77"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
            <span class="font-weight-medium" style="color: #fff;">84.77%</span>
          </v-progress-circular>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'ThroughPutYield',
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
