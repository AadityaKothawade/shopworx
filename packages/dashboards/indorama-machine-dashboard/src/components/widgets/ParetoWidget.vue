<template>
  <v-card
    v-if="label"
    ref="card"
    flat
    class="accent chart-widget-card"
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
  data: () => ({ chartHeight: 100, resizeObserver: null }),
  computed: {
    ...mapState('indoramaMachineDashboard', [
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
      const rawData = this.isDowntime ? this.downtimeparetodata : this.scrapparetodata;
      const reasonField = this.isDowntime ? 'downtimereason' : 'reason';
      const fallbackReasonField = this.isDowntime ? 'reason' : 'rejreason';
      const valueField = this.isDowntime ? 'totaldowntimeinmins' : 'rejected';
      const valueKey = this.isDowntime ? 'totaldowntimeinhour' : 'totalrejection';
      const cumulativeKey = this.isDowntime ? 'cumulativedowntime' : 'cumulativerejection';
      const valueMultiplier = this.isDowntime ? 1 / 60 : 1;

      const aggregated = (rawData || []).reduce((allReasons, item) => {
        const reason = item[reasonField] || item[fallbackReasonField] || 'Unknown';
        const rawValue = Number(item[valueField] ?? 0);
        const value = Number.isFinite(rawValue) ? rawValue * valueMultiplier : 0;
        const existing = allReasons[reason] || 0;

        return {
          ...allReasons,
          [reason]: existing + value,
        };
      }, {});

      const sortedReasons = Object.entries(aggregated)
        .sort(([, firstValue], [, secondValue]) => secondValue - firstValue);

      const totalDowntime = sortedReasons.reduce((sum, [, value]) => sum + value, 0);
      let cumulativeValue = 0;

      return sortedReasons.map(([reason, value]) => {
        cumulativeValue += value;

        return {
          reason,
          [valueKey]: value,
          [cumulativeKey]: totalDowntime ? (cumulativeValue / totalDowntime) * 100 : 0,
        };
      });
    },
    categoriesVal() {
      return (this.sourceData || []).map((item) => (
        this.isDowntime
          ? (item.reason || item.downtimereason || 'Unknown')
          : (item.reason || item.rejreason || item.defect || 'Unknown').replace('Preform Scrap - ', '')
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
    const cardEl = this.$refs.card.$el || this.$refs.card;
    this.resizeObserver = new ResizeObserver(() => {
      this.updateChartHeight();
    });
    this.resizeObserver.observe(cardEl);
    this.$nextTick(this.updateChartHeight);
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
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
