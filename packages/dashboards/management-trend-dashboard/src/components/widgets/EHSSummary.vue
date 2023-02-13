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
        EHS Summary - January 2023
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.9rem) calc(${scale} * 0.4rem);
        line-height: normal; height: 90%;`"
    >
      <div class="d-flex justify-space-between" style="height: 100%;">
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`">
              Near Miss Incidences
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              3
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >LTI (Loss To Injury)</div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              4
            </div>
          </div>
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
            First Aid Cases
            </div>
            <div
              :style="`font-size: calc(${scale} * 0.9rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              5
            </div>
          </div>
        </div>
        <div class="d-flex flex-column justify-space-between">
          <div>
            <div
              :style="`font-size: calc(${scale} * 0.7rem); margin-bottom: 5%;`"
            >
            Total Safe Working HRS
            </div>
            <div
              :style="`font-size: calc(${scale} * 1.2rem); color: #ffffff;`"
              class="font-weight-bold"
            >
              200
            </div>
          </div>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'EHSSummary',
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
