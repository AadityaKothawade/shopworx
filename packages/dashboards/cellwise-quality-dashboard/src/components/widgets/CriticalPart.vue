<template>
  <ParetoChart
    ref="chart"
    :unit="unit"
    :scale="scale"
    :title="title"
    :loading="loading"
    @selectpart="fetchData"
    :criticalpart="criticalpart"
    :columncolor="columncolor"
  />
</template>

<script>
import {
  mapState, mapActions, mapGetters, mapMutations,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ParetoChart from '../ParetoChart.vue';

export default {
  name: 'CriticalPart',
  props: {
    title: { type: String },
    scale: { type: Number, default: 1 },
    unit: { type: String },
    partindex: { type: Number },
    widgetnumber: { type: Number },
    columncolor: { type: String },
  },
  components: { ParetoChart },
  data() {
    return {
      loading: false,
      machinenames: [],
      criticalpart: null,
      interval: null,
      widgettitle: '',
    };
  },
  computed: {
    ...mapState('cellwiseQualityDashboard', [
      'shifts', 'serverTime', 'parts', 'dataFromJSON', 'siteName',
      'planParts', 'yestedayworstpart', 'intervalfetchcriticaldata', 'currentDate',
    ]),
    ...mapGetters('cellwiseQualityDashboard', ['firstShift', 'activeSite']),

    cellname() { return this.$route.query.cellname || ''; },
  },
  watch: {
    yestedayworstpart() { this.fetchData(); },
  },
  async mounted() {
    await this.fetchCriticalPart();
    if (this.dataFromJSON) {
      this.dummydata();
    } else {
      await this.fetchData();

      if (this.intervalfetchcriticaldata) {
        this.interval = setInterval(async () => {
          this.fetchData(false, false);
        }, this.intervalfetchcriticaldata * 1000);
      }
    }
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
  methods: {
    ...mapActions('cellwiseQualityDashboard', [
      'allShifts', 'getReports', 'createRecord', 'updateRecord', 'getCriticalPart', 'getFileData',
      'getBussnessTime',
    ]),
    ...mapMutations('cellwiseQualityDashboard', ['setPlanParts']),

    async dummydata() {
      const fileurl = `jsondata/criticalpart${this.widgetnumber}.json`;
      const { reasons, rejectedqty, part } = await this.getFileData(fileurl);
      const planparts = Array.isArray(this.planParts) ? [...this.planParts] : [];
      planparts.push(part);
      this.setPlanParts(planparts);
      if (this.$refs.chart) this.$refs.chart.selectedPart = part;
      this.setOptions({ reasons, rejectedqty });
    },

    async fetchData(part = false, loading = true) {
      if (loading) this.loading = true;

      if (part && !this.dataFromJSON) {
        await this.setCriticalPart(part);
        await this.fetchCriticalPart();
      }

      if (!this.shifts || this.shifts.length <= 0) await this.allShifts();
      if (!this.currentDate) await this.getBusinessTime();

      const dateStr = String(this.currentDate);
      const year = parseInt(dateStr.slice(0, 4), 10);
      const month = parseInt(dateStr.slice(4, 6), 10) - 1; // JS months are 0-indexed
      const day = parseInt(dateStr.slice(6, 8), 10);

      const targetDate = new Date(year, month, day);

      targetDate.setDate(targetDate.getDate() - 1);

      const startYYYYMMDD = parseInt(
        `${targetDate.getFullYear()}${String(targetDate.getMonth() + 1).padStart(2, '0')}${String(targetDate.getDate()).padStart(2, '0')}`,
        10,
      );
      const endYYYYMMDD = startYYYYMMDD;

      const starttimeTs = targetDate.getTime();
      const endtimeTs = new Date(targetDate).setHours(23, 59, 59, 999);

      this.setTitle(starttimeTs, endtimeTs);

      let siteId = this.activeSite
       || this.$store.state.user?.activeSite || this.$store.state.auth?.user?.site_id;
      if (!siteId) {
        try {
          const swxUser = JSON.parse(localStorage.getItem('user') || '{}');
          siteId = swxUser?.site_id || swxUser?.site?.id || swxUser?.customer?.site_id;
        } catch (e) { /* ignore */ }
      }

      const payload = {
        start: startYYYYMMDD,
        end: endYYYYMMDD,
        siteid: siteId || 0,
        cellname: this.cellname,
        partval: '',
      };

      const reportName = 'hourlyrejectionbyreason';
      const result = await this.getReports({ reportName, payload });

      try {
        const parsedResult = typeof result === 'string' ? JSON.parse(result) : result;
        const data = parsedResult.reportData || parsedResult;
        this.setOptions(data);
      } catch (e) {
        this.setOptions([]);
      }
      this.loading = false;
    },

    async setCriticalPart(part) {
      const payload = {
        partname: part,
        cell: this.cellname,
        widget: this.widgetnumber,
        siteName: this.siteName,
      };
      if (this.criticalpart) {
        // eslint-disable-next-line no-underscore-dangle
        await this.updateRecord({ id: this.criticalpart._id, elementData: payload });
        await this.fetchCriticalPart();
      } else {
        await this.createRecord(payload);
      }
    },

    async fetchCriticalPart() {
      const query = `?query=widget==${this.widgetnumber}%26%26cell=="${this.cellname}"&sortquery=modifiedtimestamp==-1&pagenumber=1&pagesize=1`;
      const criticalpart = await this.getCriticalPart(query);
      if (Array.isArray(criticalpart) && criticalpart.length) {
        [this.criticalpart] = criticalpart;
      }
    },

    setOptions(data) {
      const safeData = Array.isArray(data) ? data : [];
      const reasonMap = {};

      const uniqueParts = [...new Set(safeData.map((item) => item.partname).filter(Boolean))];
      if (uniqueParts.length > 0) {
        this.setPlanParts(uniqueParts);
      }

      let selectedPart = '';
      if (this.$refs.chart && this.$refs.chart.selectedPart) {
        selectedPart = this.$refs.chart.selectedPart;
      } else if (this.criticalpart) {
        selectedPart = this.criticalpart.partname;
      }

      if (!selectedPart) {
        if (this.widgetnumber === 1 && this.yestedayworstpart
         && this.yestedayworstpart.length >= 1) {
          const [firstWorst] = this.yestedayworstpart;
          selectedPart = firstWorst.name;
        } else if (this.widgetnumber === 2 && this.yestedayworstpart
         && this.yestedayworstpart.length >= 2) {
          const [, secondWorst] = this.yestedayworstpart;
          selectedPart = secondWorst.name;
        } else if (uniqueParts.length > 0) {
          [selectedPart] = uniqueParts;
        }
      }

      if (this.$refs.chart && selectedPart) {
        this.$refs.chart.selectedPart = selectedPart;
      }

      const matchPart = selectedPart ? selectedPart.trim().toLowerCase() : '';

      safeData.forEach((row) => {
        const rowPart = row.partname ? row.partname.trim().toLowerCase() : '';

        if (rowPart === matchPart) {
          const reason = row.reason || 'Unknown';
          const qty = row.rejected || 0;
          if (!reasonMap[reason]) {
            reasonMap[reason] = 0;
          }
          reasonMap[reason] += qty;
        }
      });

      const sortedReasons = Object.keys(reasonMap).sort((a, b) => reasonMap[b] - reasonMap[a]);
      const categories = sortedReasons;
      const series = sortedReasons.map((reason) => reasonMap[reason]);

      if (this.$refs.chart) {
        this.$refs.chart.assignData({ categories, series });
      }
    },

    setTitle(val) {
      this.yesterday = formatDate(val, 'dd/MM/yyyy');
    },

  },
};
</script>
