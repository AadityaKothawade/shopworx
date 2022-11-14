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
        Alert
      </span>
    </v-card-title>
    <v-card-text
      style="line-height: normal; color: #fff;"
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div
        class="font-weight-bold"
        :style="`font-size: calc(${scale} * 0.9rem);`"
      >
        Chiller Temperature out of limit: 8.4
      </div>
      <div
        class="font-weight-bold"
        :style="`font-size: calc(${scale} * 0.9rem);`"
      >
        Chiller Temperature out of limit: 8.4
      </div>
      <div
        class="font-weight-bold"
        :style="`font-size: calc(${scale} * 0.9rem);`"
      >
        Chiller Temperature out of limit: 8.4
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'Alert',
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
