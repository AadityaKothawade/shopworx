<template>
  <LineChart
    ref="chart"
    :scale="scale"
    :title="title"
    :loading="loading"
  />
</template>

<script>

export default {
  name: 'MeterWidget',
  props: {
    title: {
      type: String,
      default: '',
    },
    meter: {
      type: Object,
    },
    scale: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
    },
  },
  components: {
    // LineChart,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {},
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      const series = [
        { name: 'Actual', color: '#7AFC0B', data: this.meter.actualdata },
        { name: 'Standard', color: '#E96629', data: this.meter.standarddata },
      ];
      const { categories } = this.meter;
      this.$refs.chart.assignData({ categories, series });
      this.loading = false;
    },
  },
};
</script>
