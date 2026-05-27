<template>
  <ColumnChart
    ref="chart"
    :unit="unit"
    :scale="scale"
    :title="widgettitle"
    :loading="loading"
    :daterange="daterange"
  />
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import ColumnChart from '../ColumnChart.vue';

export default {
  name: 'OEEDaywise',
  props: {
    title: { type: String, default: '' },
    scale: { type: Number, default: 1 },
    unit: { type: String, default: '' },
    lastdays: { type: Number, default: 7 },
  },
  components: {
    ColumnChart,
  },
  data() {
    return {
      daterange: '',
      widgettitle: '',
      loading: false,
      config: {},
      machinenames: [],
      interval: null,
    };
  },
  computed: {
    ...mapState('cellwiseProductionDashboard', [
      'shifts',
      'machines',
      'serverTime',
      'dataFromJSON',
      'userId',
      'customerId',
      'intervalfetch',
      'currentDate',
    ]),
    ...mapGetters('cellwiseProductionDashboard', ['firstShift']),
    cellname() {
      return this.$route.query.selectedcell;
    },
  },
  watch: {
    '$route.query.selectedcell': {
      handler() {
        if (!this.dataFromJSON) {
          this.fetchData();
        } else if (this.dummydata) {
          this.dummydata(this.lastdays ? -1 : undefined);
        }
      },
    },
    currentDate() {
      if (!this.dataFromJSON) {
        this.loading = false;
        this.fetchData();
      }
    },
  },
  mounted() {
    if (this.dataFromJSON) {
      this.dummydata();
    } else {
      this.fetchData();
    }
  },
  beforeDestroy() {
    if (this.interval) clearInterval(this.interval);
  },
  methods: {
    ...mapActions('cellwiseProductionDashboard', [
      'allShifts',
      'getMachines',
      'getReports',
      'getFileData',
    ]),

    async dummydata(index) {
      try {
        let filename = 'jsondata/oeedaywise.json';
        if (index === -1) {
          filename = 'jsondata/oee15daywise.json';
        }
        const res = await this.getFileData(filename);
        const conf = await this.getFileData('config.json');
        if (conf) this.config = conf;

        if (res) {
          this.machinenames = res.machinenames || [];
          const end = new Date().getTime();
          const start = end - (86400000 * this.lastdays);
          this.setTitle(start, end);
          this.setOptions(res.reportdata);
        }
      } catch (e) {
        this.setZeroState();
      }
    },
    async fetchData() {
      if (this.loading) return;
      this.loading = true;

      try {
        // const basetime = this.currentDate || new Date().setHours(0, 0, 0, 0);
        const baseTime = this.serverTime ? new Date(this.serverTime)
          .setHours(0, 0, 0, 0) : new Date().setHours(0, 0, 0, 0);
        const endtimeTs = baseTime - 86400000;
        const starttimeTs = endtimeTs - ((this.lastdays - 1) * 86400000);
        this.setTitle(starttimeTs, endtimeTs);

        // --- YYYYMMDD DATE CONVERSION ---
        const sDate = new Date(starttimeTs);
        const startYYYYMMDD = parseInt(`${sDate.getFullYear()}${String(sDate.getMonth() + 1).padStart(2, '0')}${String(sDate.getDate()).padStart(2, '0')}`, 10);

        const eDate = new Date(endtimeTs);
        const endYYYYMMDD = parseInt(`${eDate.getFullYear()}${String(eDate.getMonth() + 1).padStart(2, '0')}${String(eDate.getDate()).padStart(2, '0')}`, 10);

        if (!this.machines || this.machines.length === 0) {
          await this.getMachines();
        }

        let filteredMachines = this.machines || [];
        if (this.cellname) {
          filteredMachines = filteredMachines.filter((m) => m.machinecell === this.cellname);
        }
        this.machinenames = filteredMachines.length > 0
          ? filteredMachines.map((m) => m.machinename).sort()
          : ['-'];
        let activeSite = this.$store.state.user?.activeSite
         || this.$store.state.auth?.user?.site_id;
        if (!activeSite) {
          try {
            const swxUser = JSON.parse(localStorage.getItem('user') || '{}');
            activeSite = swxUser?.site_id || swxUser?.site?.id || swxUser?.customer?.site_id;
          } catch (e) { /* ignore */ }
        }
        if (!activeSite && this.machines?.length > 0) {
          activeSite = this.machines[0].siteId || this.machines[0].siteid;
        }

        if (!activeSite) {
          this.setZeroState();
          this.loading = false;
          return;
        }

        const payload = {
          siteid: activeSite,
          start: startYYYYMMDD,
          end: endYYYYMMDD,
          singledaterange: false,
          all: true,
        };

        // if (this.cellname) payload.machinecell = this.cellname;

        const reportName = 'dailymachineperformance'; // 'dailymachineperformance';
        const result = await this.getReports({ reportName, payload });

        if (result) {
          const parsedResult = typeof result === 'string' ? JSON.parse(result) : result;
          const finalData = parsedResult.reportData || parsedResult;
          // console.log(`DAYWISE DATA ARRIVED (${this.lastdays} days):`, finalData);

          if (finalData && finalData.length > 0) {
            this.setOptions(finalData);
          } else {
            this.setZeroState();
          }
        } else {
          this.setZeroState();
        }
      } catch (e) {
        // console.error('OEEDaywise Fetch Error:', e);
        this.setZeroState();
      } finally {
        this.loading = false;
      }
    },

    setOptions(data) {
      if (!data) return;

      const series = [{ name: 'OEE (%)', data: [] }];

      // 1. Setup Colors & Thresholds from Config
      const safeColor = this.config.colors?.safe || '#21CE99';
      const warningColor = this.config.colors?.warning || '#FFDA6B';
      const dangerColor = this.config.colors?.danger || '#ED5353';
      const greenVal = this.config.greaterthangreen || 75;
      const redVal = this.config.lessthanred || 50;

      // Loop through the filtered Vuex machines!
      this.machinenames.forEach((machine) => {
        let oee = 0;

        // find the matching machine
        data.forEach((d) => {
          if (d.machinename === machine) {
            oee = d.oee || d.OEE || 0;
          }
        });

        // Round the value & decide the color
        const oeeinper = Number.isNaN(oee) ? 0 : Math.round(oee * 100) / 100;
        let color = warningColor; // Default Yellow
        if (oeeinper > greenVal) color = safeColor; // Green
        if (oeeinper < redVal || oeeinper === 0) color = dangerColor; // Red

        // Push the object to the chart
        series[0].data.push({ color, y: oeeinper });
      });

      const plotOptions = {
        series: {
          borderWidth: 0,
          groupPadding: 0,
          dataLabels: { enabled: true, inside: true },
        },
      };

      // 4. Render the Chart!
      if (this.$refs.chart) {
        this.$refs.chart.assignData({
          categories: this.machinenames && this.machinenames.length > 0 ? this.machinenames : ['-'],
          series,
          plotOptions,
        });
      }
    },
    setZeroState() {
      const series = [{ name: 'OEE:', data: [] }];
      const categories = this.machinenames && this.machinenames.length > 0
        ? this.machinenames
        : ['-'];

      categories.forEach(() => {
        series[0].data.push({ color: '#ED5353', y: 0 });
      });

      const plotOptions = {
        series: {
          borderWidth: 0,
          groupPadding: 0,
          dataLabels: { enabled: true, inside: true },
        },
      };

      if (this.$refs.chart) {
        this.$refs.chart.assignData({ categories, series, plotOptions });
      }
    },

    setTitle(start, end) {
      this.widgettitle = `Last ${this.lastdays} days (%)`;
      this.daterange = `${this.dateFormat(start)} - ${this.dateFormat(end)}`;
    },

    dateFormat(val) {
      if (!val) return '';
      try {
        const date = new Date(val);
        if (Number.isNaN(date.getTime())) return '';
        const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
        const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
        const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);
        return `${day}/${month}/${year}`;
      } catch (e) {
        return '';
      }
    },
  },
};
</script>
