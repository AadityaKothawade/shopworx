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
      :style="`padding: calc(${scale} * 0.4rem);`"
      class="font-weight-bold" style="background: #295692; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        M78 OEE
      </span>
    </v-card-title>
    <v-card-text
      style="line-height: normal;"
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div class="d-flex justify-space-between">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Bach number
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem);`"
              class="font-weight-bold"
            >
              GDL1234N55
            </div>
          </div>
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Shift Target
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem);`"
              class="font-weight-bold"
            >
              8500
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Plan Qty / Actual Qty
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.8rem);`"
              class="font-weight-bold"
            >
              12000 / 9824
            </div>
          </div>
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Shift Actual
            </div>
            <div :style="`font-size: calc(${scale} * 0.8rem);`" class="font-weight-bold">6340</div>
          </div>
        </div>
        <div>
          <div
            :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            class="text-center"
          >
            Efficiency
          </div>
          <!-- <v-progress-circular
            :size="100 * scale"
            :value="81"
            rotate="-90"
            width="12"
            color="success lighten-2"
            :style="`margin-top: calc(${scale} * 0.1rem);`"
          >
            <span class="font-weight-medium">81%</span>
          </v-progress-circular> -->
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
