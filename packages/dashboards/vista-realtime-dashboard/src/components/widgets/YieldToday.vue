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
        Yield Today
      </span>
    </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 1rem) calc(${scale} * 0.4rem);`"
    >
      <div>
        <table class="w-full" :style="`font-size: calc(${scale} * 0.7rem);`">
          <tr>
            <th class="text-left">Batch</th>
            <th>BBL %</th>
            <th>LBL %</th>
            <th>Total</th>
          </tr>
          <tr style="color: #fff;">
            <td>GDL1234N50</td>
            <td>92.8%</td>
            <td>93.2%</td>
            <td>91.2%</td>
          </tr>
          <tr style="color: #fff;">
            <td>GDL1234N51</td>
            <td>92.8%</td>
            <td>93.2%</td>
            <td>91.2%</td>
          </tr>
          <tr style="color: #fff;">
            <td>GDL1234N52</td>
            <td>92.8%</td>
            <td>93.2%</td>
            <td>91.2%</td>
          </tr>
          <tr style="color: #fff;">
            <td>GDL1234N53</td>
            <td>92.8%</td>
            <td>93.2%</td>
            <td>91.2%</td>
          </tr>
        </table>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'YieldToday',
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
