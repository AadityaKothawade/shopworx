<template>
  <v-card
    v-if="inProgressData && currentDataArray && label"
    ref="card"
    flat
    class="accent white--text chart-widget-card"
    style="height:100%;border-radius:10px;"
  >
    <v-card-title :class="titleClass" class="chart-widget-title">
      <span class="chart-title-text">{{ widgetData.widgetName }}</span>
    </v-card-title>
    <v-card-text class="chart-widget-body">
      <line-chart
        :axisvalue="axisLabel"
        :categoriesVal="categories"
        :plotLineData="plotLineData"
        :seriesData="seriesData"
        :min="min"
        :chartHeight="chartHeight"
      />
    </v-card-text>
  </v-card>
</template>

<script>
import moment from 'moment';
import { mapState } from 'vuex';
import LineChart from '../charts/LineChart.vue';

export default {
  name: 'LinechartWidget',
  components: { LineChart },
  props: { widgetData: { type: Object, required: true } },
  data: () => ({
    categories: [],
    plotLineData: 0,
    axisLabel: {},
    seriesData: [],
    min: 0,
    chartHeight: 100,
  }),
  computed: {
    ...mapState('indoramaMachineDashboard/dashboard', [
      'currentDataArray',
      'inProgressData',
      'label',
      'config',
    ]),
    cycleTimeConfig() { return this.config?.dashboard?.cycleTime || {}; },
    titleClass() {
      const size = this.$vuetify.breakpoint.lgAndUp ? 'title' : 'body-2';
      return `primary py-1 ${size} font-weight-medium`;
    },
  },
  watch: {
    currentDataArray: {
      immediate: true,
      handler(newData) { this.updateChartData(newData); },
    },
    cycleTimeConfig() { this.updateChartData(this.currentDataArray); },
    label() { this.updateChartData(this.currentDataArray); },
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
    updateChartData(newData) {
      if (!newData || !this.inProgressData) return;
      const targetField = this.cycleTimeConfig.targetField || 'cycletime';
      const minOffset = this.cycleTimeConfig.minOffset || 0;
      const maxOffset = this.cycleTimeConfig.maxOffset || 0;
      this.categories = newData.map((item) => (
        moment(item.createdTimestamp, 'DD-MM-YYYY:HH:mm:ss').format('HH:mm')
      ));
      this.seriesData = newData.map((item) => (
        item[this.widgetData.colsToDisplay.primary.seriesname]
      ));
      this.plotLineData = Number(this.inProgressData[targetField]) || 0;
      this.axisLabel = {
        yAxisLable: this.cycleTimeConfig.yAxisLabel
          || this.label?.CYCLETIMEPERFORMANCE?.yAxisLable
          || 'Cycle Time',
        plotLineLabel: `${this.cycleTimeConfig.plotLineLabel
          || this.label?.CYCLETIMEPERFORMANCE?.plotLineLabel
          || 'Std'}: ${this.plotLineData}`,
        seriesName: this.cycleTimeConfig.seriesName || this.widgetData.widgetName,
        maxOffset,
      };
      this.min = Math.max(0, this.plotLineData - minOffset);
    },
  },
};
</script>
