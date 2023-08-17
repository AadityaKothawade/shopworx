<template>
  <v-card flat dark outlined rounded="lg" height="100%" color="#283B52" class="flex text-uppercase">
    <v-card-title
      :style="`padding: calc(${scale} * 0.4rem)`"
      class="font-weight-bold"
      style="background: #295692;">
      <span :style="`font-size: calc(${scale} * 0.7rem); line-height: normal;`">
        {{ title }}
      </span>
    </v-card-title>
    <v-card-text class="d-flex justify-center"
      :style="`padding: calc(${scale} * 0.5rem) calc(${scale} * 0.4rem); line-height: normal;`">
      <span v-if="chartType=== 'multiColumn'">
        <multi-column-chart :scale="scale" :chartData="data" />
      </span>
      <span v-if="chartType === 'singleColumn'">
        <single-column-chart :scale="scale" :chartData="data" />
      </span>
      <span v-if="chartType === 'pareto'">
        <pareto-chart :scale="scale" :chartData="data" />
      </span>
    </v-card-text>
  </v-card>
</template>

<script>
import MultiColumnChart from './MultiColumnChart.vue';
import SingleColumnChart from './SingleColumnChart.vue';
import ParetoChart from './ParetoChart.vue';

export default {
  name: 'Production',
  components: {
    MultiColumnChart,
    SingleColumnChart,
    ParetoChart,
  },
  props: {
    title: {
      type: String,
      required: true,
    },
    chartType: {
      type: String,
      required: true,
    },
    data: {
      type: Object,
      required: true,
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
  mounted() { },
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
