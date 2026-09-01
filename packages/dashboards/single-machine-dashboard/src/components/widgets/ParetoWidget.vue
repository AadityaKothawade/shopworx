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
import {
  buildParetoData,
  getDowntimeParetoConfig,
  getScrapParetoConfig,
} from '../../utils/pareto.util';
import { getSelectedDashboardMachines } from '../../utils/machine.util';

export default {
  name: 'ParetoWidget',
  components: { ParetoChart },
  props: { widgetData: { type: Object, required: true } },
  data: () => ({ chartHeight: 100, resizeObserver: null }),
  computed: {
    ...mapState('singleMachineDashboard', [
      'label',
      'machineName',
      'machines',
      'isLineDashboard',
    ]),
    ...mapState('singleMachineDashboard/paretoMtd', [
      'downtimeparetodata',
      'scrapparetodata',
    ]),
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
    isDowntime() {
      return this.widgetData.widgetName === 'DOWNTIME PARETO - MTD';
    },
    paretoMachineName() {
      if (!this.isLineDashboard) {
        return this.machineName;
      }

      const { statusMachine, rejectionMachine } = getSelectedDashboardMachines(
        this.machines,
        this,
      );
      const selectedMachine = this.isDowntime ? statusMachine : rejectionMachine;

      return selectedMachine?.machinename || this.machineName;
    },
    sourceData() {
      const rawData = this.isDowntime
        ? this.downtimeparetodata
        : this.scrapparetodata;
      const paretoConfig = this.isDowntime
        ? getDowntimeParetoConfig()
        : getScrapParetoConfig();
      const filteredData = buildParetoData(rawData, {
        ...paretoConfig,
        machineName: this.paretoMachineName,
      });

      if (this.isLineDashboard && rawData?.length && !filteredData.length) {
        return buildParetoData(rawData, paretoConfig);
      }

      return filteredData;
    },
    categoriesVal() {
      return (this.sourceData || []).map((item) => (
        `${item.category || 'Unknown'}`.replace('Preform Scrap - ', '')
      ));
    },
    firstSeriesData() {
      return (this.sourceData || []).map((item) => (
        item.value
      ));
    },
    secondSeriesData() {
      return (this.sourceData || []).map((item) => (
        item.cumulative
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
