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
      class="font-weight-bold" style="background: #295692;"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem); line-height: normal;`">
        {{$t('downtimeAnalysis')}}
      </span>
    </v-card-title>
    <v-card-text
      class="d-flex justify-center"
      :style="`padding: calc(${scale} * 0.5rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <ParetoChart :scale="scale" />
    </v-card-text>
  </v-card>
</template>

<script>
import ParetoChart from './ParetoChart.vue';

export default {
  name: 'DowntimeSummary',
  components: {
    ParetoChart,
  },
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
