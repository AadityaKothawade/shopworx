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
      class="font-weight-bold d-flex justify-space-between"
      style="background: #85E783; line-height: normal;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        M78 OEE
      </span>
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        Running
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <div class="d-flex h-full justify-space-between">
        <div
          style="width: 49%;"
          class="d-flex flex-column justify-space-between h-full"
          :style="`font-size: calc(${scale} * 0.7rem);`"
        >
          <div>
            <div style="margin-bottom: 1%;">Utilization</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              98.32%
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Efficiency</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff; margin-bottom: 5%;`"
            >
              85.77%
            </div>
          </div>
          <div>
            <div style="margin-bottom: 1%;">Quality</div>
            <div
              class="font-weight-bold"
              :style="`font-size: calc(${scale} * 0.9rem); color: #fff;`"
            >
              80.49%
            </div>
          </div>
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
