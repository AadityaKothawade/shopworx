<template>
  <LineChart
    :scale="scale"
    :title="title"
    ref="chart"
    :loading="loading"
    unit="Yield %"
  />
</template>

<script>
import { mapState, mapActions } from 'vuex';
import LineChart from './LineChart.vue';

export default {
  name: 'CapacityUtilisationTrend',
  props: {
    title: {
      type: String,
    },
    scale: {
      type: Number,
      default: 1,
    },
    trendType: {
      type: String,
    },
  },
  components: {
    LineChart,
  },
  data() {
    return {
      loading: false,
      timeInterval: null,
    };
  },
  computed: {
    ...mapState('user', ['activeSite']),
  },
  mounted() {
    if (this.activeSite) {
      this.fetchData();
      this.timeInterval = setInterval(() => {
        this.fetchData();
      }, 30000);
    }
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  watch: {
    activeSite() {
      this.fetchData();
    },
  },
  methods: {
    ...mapActions('report', ['executeReport']),

    async fetchData() {
      if (this.trendType === 'week') {
        const response = await this.fetchReport('daywisecapacityutilisation', 'week');
        if (response) {
          try {
            const result = JSON.parse(response).reportData;
            const categories = result.dates.map((d) => this.intToDate(d));
            result.categories = categories;
            result.data = result.weights;
            this.$refs.chart.assignData(result);
          } catch (e) {
            console.error(e);
          }
        }
      }
      if (this.trendType === 'month') {
        const response = await this.fetchReport('weekwisecapacityutilisation', 'month');
        if (response) {
          try {
            const result = JSON.parse(response).reportData;
            result.categories = result.weeknumbers.map((w) => `Week ${w}`);
            result.data = result.weights;
            this.$refs.chart.assignData(result);
          } catch (e) {
            console.error(e);
          }
        }
      }
      if (this.trendType === 'year') {
        const monthlist = [
          'Jan', 'Feb', 'Mar', 'Apr',
          'May', 'Jun', 'Jul', 'Aug',
          'Sep', 'Oct', 'Nov', 'Dec',
        ];
        const response = await this.fetchReport('monthwisecapacityutilisation', 'year');
        if (response) {
          try {
            const result = JSON.parse(response).reportData;
            result.categories = result.months.map((m) => monthlist[m - 1]);
            result.data = result.weights;
            this.$refs.chart.assignData(result);
          } catch (e) {
            console.error(e);
          }
        }
      }
    },

    async fetchReport(reportName, trendType) {
      const daterange = this.getDateRange(trendType);
      const payload = {
        siteid: this.activeSite,
        ...daterange,
      };
      const response = await this.executeReport({
        reportName,
        payload,
      });
      return response;
    },

    getDateRange(rangetype) {
      const today = new Date();
      const curr = new Date();
      if (rangetype === 'week') {
        const first = curr.getDate() - curr.getDay();
        let firstday = new Date(curr.setDate(first));
        if (firstday.getDate() > new Date().getDate()) {
          firstday = new Date(today.getFullYear(), today.getMonth(), 1);
        }
        return { start: this.dateToInt(firstday), end: this.dateToInt(today) };
      }
      if (rangetype === 'month') {
        curr.setDate(1);
        return { start: this.dateToInt(curr), end: this.dateToInt(today) };
      }
      if (rangetype === 'year') {
        curr.setDate(1);
        curr.setMonth(0);
        return { start: this.dateToInt(curr), end: this.dateToInt(today) };
      }
      return {};
    },

    dateToInt(d) {
      const date = new Date(d);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },

    intToDate(value) {
      const str = `${value}`;
      const day = str.substring(6, 8);
      const month = str.substring(4, 6);
      const year = str.substring(0, 4);
      const date = new Date(year, parseInt(month, 10) - 1, parseInt(day, 10));
      return `${date.getDate()} ${date.toLocaleString('default', { month: 'short' })}`;
    },
  },
};
</script>
