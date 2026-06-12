<template>
  <v-card
    v-if="label"
    ref="card"
    flat
    class="accent white--text chart-widget-card"
    style="height:100%;border-radius:10px;"
  >
    <v-card-title :class="titleClass" class="chart-widget-title">
      <span class="chart-title-text">{{ widgetData.widgetName }}</span>
    </v-card-title>
    <v-card-text class="chart-widget-body">
      <pareto-chart
        :tooltip="chartTooltip"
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
import ParetoChart from '../charts/ParetoChart.vue';

export default {
  name: 'ParetoWidget',
  components: { ParetoChart },
  props: { widgetData: { type: Object, required: true } },
  data: () => ({ chartHeight: 100 }),
  computed: {
    ...mapState('indoramaMachineDashboard/dashboard', [
      'downtimeparetodata',
      'scrapparetodata',
      'label',
    ]),
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
    isDowntime() {
      return this.widgetData.widgetName === 'DOWNTIME PARETO - MTD';
    },
    sourceData() {
      return this.isDowntime ? this.downtimeparetodata : this.scrapparetodata;
    },
    categoriesVal() {
      return (this.sourceData || []).map((item) => (
        this.isDowntime ? item.reason : item.defect.replace('Preform Scrap - ', '')
      ));
    },
    firstSeriesData() {
      return (this.sourceData || []).map((item) => (
        this.isDowntime ? item.totaldowntimeinhour : item.totalrejection
      ));
    },
    secondSeriesData() {
      return (this.sourceData || []).map((item) => (
        this.isDowntime ? item.cumulativedowntime : item.cumulativerejection
      ));
    },
    chartTooltip() {
      return this.isDowntime
        ? {
          firsttooltip: this.label?.DOWNTIMEPARETO?.firsttooltip,
          secondtooltip: this.label?.DOWNTIMEPARETO?.secondtooltip,
          firstyAxisLable: this.label?.DOWNTIMEPARETO?.firstyAxisLable,
          secondyAxisLable: this.label?.DOWNTIMEPARETO?.secondyAxisLable,
        }
        : {
          firsttooltip: this.label?.SCRAPPARETO?.firsttooltip,
          secondtooltip: this.label?.SCRAPPARETO?.secondtooltip,
          firstyAxisLable: this.label?.SCRAPPARETO?.firstyAxisLable,
          secondyAxisLable: this.label?.SCRAPPARETO?.secondyAxisLable,
        };
    },
  },
  mounted() {
    this.$nextTick(this.updateChartHeight);
    window.addEventListener('resize', this.updateChartHeight);
  },
  beforeDestroy() {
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
  },
};
</script>
