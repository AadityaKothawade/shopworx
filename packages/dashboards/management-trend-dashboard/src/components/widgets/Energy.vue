<template>
  <LineChart
    :scale="scale"
    :title="title"
    ref="linechart"
    :loading="loading"
    unit="KWH/KG"
    v-if="chartType === 'line'"
  />
  <ColumnChart
    :scale="scale"
    :title="title"
    ref="linechart"
    :loading="loading"
    unit="KWH/KG"
    v-else
  />
</template>

<script>
import { mapState } from 'vuex';
import LineChart from './LineChart.vue';
import ColumnChart from './ColumnChart.vue';

export default {
  name: 'EnergyWidget',
  props: {
    title: {
      type: String,
    },
    scale: {
      type: Number,
      default: 1,
    },
    chartType: {
      type: String,
    },
  },
  components: {
    LineChart,
    ColumnChart,
  },
  data() {
    return {
      loading: false,
    };
  },
  computed: {
    ...mapState('user', ['activeSite']),
  },
  mounted() {
    this.getDateRange();
  },
  watch: {
    activeSite() {
      // this.readyPayload();
    },
  },
  methods: {
    readyPayload() {
      let reportName = '';
      if (this.trendType === 'week') {
        reportName = 'daywiseproductiontrend';
      }
      if (this.trendType === 'month') {
        reportName = 'weekwiseproductiontrend';
      }
      if (this.trendType === 'year') {
        reportName = 'monthwiseproductiontrend';
      }
      const payload = {
        siteid: this.activeSite,
        // start: parseInt(obj.start),
        // end: parseInt(obj.end),
      };
      this.$refs.linechart.assignData(payload, reportName);
    },
    getDateRange() {
      const today = new Date();
      const curr = new Date();
      const first = curr.getDate() - curr.getDay();
      let firstday = new Date(curr.setDate(first));
      // const lastday = new Date(curr.setDate(first + 6)).toUTCString();
      if (firstday.getDate() > new Date().getDate()) {
        firstday = new Date(today.getFullYear(), today.getMonth(), 1);
      }
      console.log(this.dateFormat(firstday), this.dateFormat(today));
    },
    dateFormat(d) {
      const date = new Date(d);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
  },
};
</script>
