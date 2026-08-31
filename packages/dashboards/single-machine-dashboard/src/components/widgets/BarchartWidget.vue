<template>
  <v-card
    ref="card"
    flat
    class="accent chart-widget-card"
    style="height:100%;border-radius:10px;"
  >
    <v-card-title :class="titleClass" class="chart-widget-title">
      <span class="chart-title-text">{{ widgetData.widgetName }}</span>
      <span class="chart-title-sub">{{ totalEnergy }}</span>
    </v-card-title>
    <v-card-text class="chart-widget-body">
      <bar-chart
        :tooltip="tooltip"
        :categoriesVal="categoriesVal"
        :firstSeriesData="firstSeriesData"
        :secondSeriesData="secondSeriesData"
        :chartHeight="chartHeight"
      />
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import BarChart from '../charts/BarChart.vue';

export default {
  name: 'BarchartWidget',
  components: { BarChart },
  props: { widgetData: { type: Object, required: true } },
  data: () => ({
    categoriesVal: [],
    firstSeriesData: [],
    secondSeriesData: [],
    totalEnergy: '',
    tooltip: {},
    chartHeight: 100,
    resizeObserver: null,
  }),
  computed: {
    ...mapState('singleMachineDashboard', ['energydata', 'label']),
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
  },
  watch: {
    energydata: { immediate: true, handler() { this.processEnergyData(); } },
  },
  mounted() {
    const cardEl = this.$refs.card.$el || this.$refs.card;
    this.resizeObserver = new ResizeObserver(() => {
      this.updateChartHeight();
    });
    this.resizeObserver.observe(cardEl);
    this.$nextTick(this.updateChartHeight);
    window.addEventListener('resize', this.updateChartHeight);
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.updateChartHeight);
  },
  methods: {
    updateChartHeight() {
      const { card } = this.$refs;
      if (!card) return;
      const cardEl = card.$el || card;
      const titleEl = cardEl.querySelector('.v-card__title');
      const titleH = titleEl ? titleEl.offsetHeight : 36;
      this.chartHeight = Math.max(60, cardEl.clientHeight - titleH - 4);
    },
    processEnergyData() {
      const { ENERGY } = this.label || {};
      this.categoriesVal = [];
      this.firstSeriesData = [];
      this.secondSeriesData = [];
      let totalActual = 0;
      let totalStandard = 0;
      (this.energydata || []).forEach((item) => {
        this.categoriesVal.push(item.metername);
        this.firstSeriesData.push(item.actualkwh);
        this.secondSeriesData.push(item.standardkwh);
        totalActual += item.actualkwh;
        totalStandard += item.standardkwh;
      });
      this.tooltip = {
        firsttooltip: ENERGY?.firsttooltip,
        secondtooltip: ENERGY?.secondtooltip,
        yAxis: ENERGY?.yAxisLable,
      };
      const act = Math.round(totalActual * 1000) / 1000;
      const std = Math.round(totalStandard * 1000) / 1000;
      this.totalEnergy = `Total Act/Std: ${act}/${std}`;
    },
  },
};
</script>
