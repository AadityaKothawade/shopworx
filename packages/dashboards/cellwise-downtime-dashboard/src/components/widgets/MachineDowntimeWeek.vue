<template>
  <MachineWiseChart
    ref="chart"
    :unit="unit"
    :scale="scale"
    :loading="loading"
    title="Last 7 Days (MINS)"
    :daterange="daterange"
  />
</template>

<script>
import { mapActions, mapGetters, mapState } from 'vuex';
import MachineWiseChart from '../MachineWiseChart.vue';

export default {
  name: 'MachineDowntimeWeek',
  props: {
    widgettitle: { type: String },
    scale: { type: Number, default: 1 },
    unit: { type: String },
  },
  components: { MachineWiseChart },
  data() {
    return { loading: false, daterange: '', currentshifttime: null };
  },
  computed: {
    ...mapState('cellwiseDowntimeDashboard', [
      'shifts', 'serverTime', 'dataFromJSON', 'config', 'machines', 'downtimeReasons', 'currentDate',
    ]),
    ...mapGetters('cellwiseDowntimeDashboard', ['firstShift']),
    cellname() { return this.$route.query.selectedcell; },
    chunkSize() { return (this.config && this.config.last7DaysWidgetSlideItems) || 8; },
  },
  watch: {
    cellname() { this.fetchData(); },
    currentDate(newVal, oldVal) {
      if (newVal && newVal !== oldVal && !this.dataFromJSON) this.fetchData();
    },
  },
  mounted() {
    if (!this.dataFromJSON) this.fetchData();
  },
  methods: {
    ...mapActions('cellwiseDowntimeDashboard', [
      'allShifts', 'getReports', 'getMachines', 'fetchDowntimeReasons',
    ]),

    getSiteId() { return this.$store.getters['cellwiseDowntimeDashboard/activeSite']; },

    parseBusinessDate(yyyymmdd) {
      const dateStr = yyyymmdd.toString();
      const year = parseInt(dateStr.substring(0, 4), 10);
      const month = parseInt(dateStr.substring(4, 6), 10) - 1;
      const day = parseInt(dateStr.substring(6, 8), 10);
      return new Date(year, month, day);
    },

    getYYYYMMDD(dateObj) {
      return parseInt(
        `${dateObj.getFullYear()}${String(dateObj.getMonth() + 1).padStart(2, '0')}${String(dateObj.getDate()).padStart(2, '0')}`,
        10,
      );
    },

    async fetchData() {
      if (this.loading) return;
      this.loading = true;

      try {
        if (!this.currentDate) {
          this.setZeroState();
          return;
        }

        const endDateObj = this.parseBusinessDate(this.currentDate);
        endDateObj.setDate(endDateObj.getDate() - 1);

        const startDateObj = new Date(endDateObj.getTime());
        startDateObj.setDate(startDateObj.getDate() - 6);

        const endYYYYMMDD = this.getYYYYMMDD(endDateObj);
        const startYYYYMMDD = this.getYYYYMMDD(startDateObj);

        this.setTitle(startDateObj.getTime(), endDateObj.getTime());

        const activeSite = this.getSiteId();
        if (!activeSite) {
          this.setZeroState();
          return;
        }

        const payload = {
          start: startYYYYMMDD,
          end: endYYYYMMDD,
          siteid: activeSite,
        };

        const reportName = 'dailymachinedowntime';
        const result = await this.getReports({ reportName, payload });

        if (result) {
          let parsed = typeof result === 'string' ? JSON.parse(result) : result;
          if (typeof parsed === 'string') {
            try { parsed = JSON.parse(parsed); } catch (e) { console.warn(e); }
          }

          let actualArray = null;
          if (Array.isArray(parsed)) actualArray = parsed;
          else if (parsed && Array.isArray(parsed.reportData)) actualArray = parsed.reportData;
          else if (parsed && Array.isArray(parsed.data)) actualArray = parsed.data;

          if (actualArray && actualArray.length > 0 && this.cellname) {
            if (!this.machines || this.machines.length === 0) await this.getMachines();
            let validMachineNames = [];
            if (this.machines && this.machines.length > 0) {
              validMachineNames = this.machines
                .filter((m) => m.machinecell === this.cellname)
                .map((m) => m.machinename);
            }
            if (validMachineNames.length > 0) {
              actualArray = actualArray.filter((row) => {
                const mName = row.machinename || row.machine || row.assetname || '';
                return validMachineNames.includes(mName);
              });
            } else actualArray = [];
          }

          if (actualArray && actualArray.length > 0) {
            if (!this.downtimeReasons || this.downtimeReasons.length === 0) {
              if (typeof this.fetchDowntimeReasons === 'function') {
                try { await this.fetchDowntimeReasons(); } catch (e) { /* Ignore */ }
              }
            }

            const machineMap = {};
            const reasonColors = {};
            const safeReasons = Array.isArray(this.downtimeReasons) ? this.downtimeReasons : [];
            const colors = [
              '#FFC107', '#FF9800', '#2196F3', '#4CAF50', '#F44336',
              '#9C27B0', '#00BCD4', '#607D8B', '#E91E63', '#3F51B5',
            ];
            let colorIdx = 0;

            actualArray.forEach((row) => {
              const mName = row.machinename || row.machine || row.assetname || 'Unknown';

              let reason = 'No Reason';
              const officialReason = safeReasons.find((r) => {
                if (r.code && row.code && r.code.toString() === row.code.toString()
                && row.code !== '-') return true;
                const masterText = (r.name || r.reason || r.downtimereason || '')
                  .toLowerCase().trim();
                const reportText = (row.downtimereason || '').toLowerCase().trim();
                return masterText === reportText && reportText !== '' && reportText !== '-';
              });

              if (officialReason && (officialReason.name || officialReason.reason)) {
                reason = officialReason.name || officialReason.reason;
              } else if (row.downtimereason && row.downtimereason !== '-') {
                reason = row.downtimereason;
              }

              if (!reasonColors[reason]) {
                reasonColors[reason] = colors[colorIdx % colors.length];
                colorIdx += 1;
              }

              let dTime = 0;
              if ('totaldowntimeinmins' in row) dTime = row.totaldowntimeinmins;
              else if ('downtime' in row) dTime = row.downtime;

              if (!machineMap[mName]) machineMap[mName] = {};
              if (!machineMap[mName][reason]) machineMap[mName][reason] = 0;
              machineMap[mName][reason] += (Number(dTime) || 0);
            });

            const chartOptions = Object.keys(machineMap).sort().map((mName) => {
              const series = Object.keys(machineMap[mName]).map((reason) => {
                const totalMins = machineMap[mName][reason];
                const totalSeconds = Math.round(totalMins * 60);
                const hrs = Math.floor(totalSeconds / 3600);
                const mns = Math.floor((totalSeconds % 3600) / 60);
                const scs = totalSeconds % 60;
                const formattedTime = `${hrs.toString().padStart(2, '0')}:${mns.toString()
                  .padStart(2, '0')}:${scs.toString().padStart(2, '0')}`;

                return {
                  name: reason,
                  data: [{
                    y: Number(totalMins.toFixed(2)),
                    customTime: formattedTime,
                  }],
                  color: reasonColors[reason],
                };
              });

              return {
                machinename: mName,
                id: mName,
                options: {
                  chart: { type: 'bar', backgroundColor: 'transparent', margin: [0, 0, 0, 0] },
                  title: { text: null },
                  xAxis: { categories: [mName], visible: false, labels: {} },
                  yAxis: {
                    visible: false, min: 0, title: { text: null }, labels: {},
                  },
                  legend: { enabled: false },
                  tooltip: { pointFormat: '{series.name}: <b>{point.customTime}</b>' },
                  plotOptions: { series: { stacking: 'normal', borderWidth: 0, dataLabels: {} } },
                  series,
                  credits: { enabled: false },
                },
              };
            });

            const paginatedResult = this.sliceIntoChunks(chartOptions, this.chunkSize);
            if (this.$refs.chart && paginatedResult.length > 0) {
              this.$refs.chart.assignData(paginatedResult);
            } else this.setZeroState();
          } else this.setZeroState();
        } else this.setZeroState();
      } catch (e) {
        this.setZeroState();
      } finally {
        this.loading = false;
      }
    },

    setZeroState() {
      if (this.$refs.chart) this.$refs.chart.assignData([]);
    },

    setTitle(start, end) {
      if (start && end && start !== end) this.daterange = `${this.dateFormat(start)} - ${this.dateFormat(end)}`;
      else this.daterange = this.dateFormat(start);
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
      } catch (e) { return ''; }
    },

    sliceIntoChunks(arr, chunkSize) {
      const res = [];
      for (let i = 0; i < arr.length; i += chunkSize) {
        const chunk = arr.slice(i, i + chunkSize);
        res.push(chunk);
      }
      return res;
    },
  },
};
</script>
