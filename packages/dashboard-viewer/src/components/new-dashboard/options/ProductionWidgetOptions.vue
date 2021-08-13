<template>
  <v-select
    item-text="name"
    item-value="value"
    v-model="config.chartType"
    label="Chart type"
    :items="chartTypes"
    @change="sendData"
    return-object
  ></v-select>
</template>

<script>
export default {
  name: 'text-widget-options',
  props: ['data'],
  data() {
    return {
      chartTypes: [
        {
          name: 'Bar',
          value: 'column',
        },
        {
          name: 'Area spline',
          value: 'areaspline',
        },
        {
          name: '3D bubble',
          value: 'bubble',
        },
      ],
      config: {
        chartTypes: '',
      },
    };
  },

  watch: {
    data() {
      this.config = { ...this.data };
    },
  },

  mounted() {
    if (this.data) {
      this.config = { ...this.data };
    } else {
      this.config = {};
    }
  },
  methods: {
    sendData() {
      this.$emit('getData', this.config);
    },
  },
};
</script>
