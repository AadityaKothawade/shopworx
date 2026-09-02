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
    lastValidPlotLineData: 0,
    axisLabel: {},
    seriesData: [],
    min: 0,
    chartHeight: 100,
    resizeObserver: null,
  }),
  computed: {
    ...mapState('singleMachineDashboard', [
      'currentTime',
      'isLineDashboard',
      'inProgressData',
      'label',
      'config',
    ]),
    ...mapState('singleMachineDashboard/cycleTimeShift', ['currentDataArray']),
    ...mapState('singleMachineDashboard/productionStatus', ['productionstatus']),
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
    inProgressData: {
      immediate: true,
      handler() { this.updateChartData(this.currentDataArray); },
    },
    cycleTimeConfig() { this.updateChartData(this.currentDataArray); },
    label() { this.updateChartData(this.currentDataArray); },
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
    updateChartData(newData) {
      if (!this.label) return;
      this.plotLineData = 0;
      this.seriesData = [];
      this.categories = [];
      const tagName = this.widgetData.colsToDisplay.primary;
      const minOffset = this.cycleTimeConfig.minOffset || 0;
      const maxOffset = this.cycleTimeConfig.maxOffset || 0;
      const planningStdCycleTime = Number(this.inProgressData?.stdcycletime) || 0;
      let standardCycleTimeRaw = 0;
      if (this.isLineDashboard) {
        standardCycleTimeRaw = planningStdCycleTime > 0
          ? 3600 / planningStdCycleTime
          : 0;
      } else {
        standardCycleTimeRaw = Number(
          this.inProgressData?.stdcycletime ?? 0,
        ) || 0;
      }
      if (standardCycleTimeRaw > 0) {
        this.lastValidPlotLineData = standardCycleTimeRaw;
      }
      this.plotLineData = standardCycleTimeRaw > 0
        ? standardCycleTimeRaw
        : this.lastValidPlotLineData || 0;
      let sourceData = [];
      if (Array.isArray(newData) && newData.length) {
        sourceData = newData;
      } else if (!this.isLineDashboard) {
        sourceData = this.buildFallbackCycleTimeData(tagName.seriesname, 0);
      }

      for (let index = 0; index < sourceData.length; index += 1) {
        const rawValue = sourceData[index][tagName.seriesname];
        if (rawValue !== undefined && rawValue !== null && `${rawValue}`.trim() !== '') {
          this.seriesData.push(Number(rawValue) || 0);
          this.categories.push(moment.utc(sourceData[index].createdTimestamp, 'DD-MM-YYYY:HH:mm:ss').local().format('HH:mm'));
        }
      }
      if (this.seriesData.length && this.seriesData.every((value) => value === 0)) {
        this.seriesData = [];
      }
      const plotLineDisplayValue = Number(this.plotLineData).toFixed(2);
      this.axisLabel = {
        yAxisLable: this.cycleTimeConfig.yAxisLabel
          || (this.label ? this.label.CYCLETIMEPERFORMANCE.yAxisLable : 'Cycle Time'),
        plotLineLabel: `${this.cycleTimeConfig.plotLineLabel
          || (this.label ? this.label.CYCLETIMEPERFORMANCE.plotLineLabel : 'Std')
        }: ${plotLineDisplayValue}`,
        seriesName: this.cycleTimeConfig.seriesName || this.widgetData.widgetName,
        maxOffset,
      };
      this.min = Math.max(0, Number(this.plotLineData) - minOffset);
    },
    buildFallbackCycleTimeData(seriesName, cycleTime) {
      const now = Number(this.currentTime) || Date.now();
      const fallbackCycleTime = Number(cycleTime) || 0;

      return Array.from({ length: 6 }, (_, index) => ({
        [seriesName]: fallbackCycleTime,
        createdTimestamp: moment(now)
          .subtract((5 - index) * 10, 'minutes')
          .format('DD-MM-YYYY:HH:mm:ss'),
      }));
    },
  },
};
</script>
