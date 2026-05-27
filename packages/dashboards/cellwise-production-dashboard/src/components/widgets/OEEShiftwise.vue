<template>
  <ColumnChart
    ref="chart"
    :unit="unit"
    :scale="scale"
    :legend="true"
    title="Shift (%)"
    :loading="loading"
    :daterange="daterange"
  />
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';

import ColumnChart from '../ColumnChart.vue';

export default {
  name: 'OEEShiftwise',
  props: {
    scale: { type: Number, default: 1 },
    unit: { type: String, default: '' },
  },
  components: {
    ColumnChart,
  },
  data() {
    return {
      daterange: '',
      loading: false,
      machinenames: [],
      plotLines: [
        {
          value: 0,
          color: '#72E7B2',
          dashStyle: '',
          width: 2,
          label: {
            rotation: 0, text: '80', x: -5, y: -2, style: { fontSize: 8, color: '#fff' },
          },
        },
        {
          value: 0,
          color: '#FFDA6B',
          dashStyle: '',
          width: 2,
          label: {
            rotation: 0, text: '60', x: -5, y: -2, style: { fontSize: 8, color: '#fff' },
          },
        },
      ],
    };
  },
  computed: {
    ...mapState('cellwiseProductionDashboard', [
      'shifts', 'machines', 'serverTime', 'dataFromJSON', 'config', 'theme', 'userId', 'customerId', 'currentShift', 'currentDate',
    ]),
    ...mapGetters('cellwiseProductionDashboard', ['firstShift', 'activeTheme']),
    cellname() {
      return this.$route.query.selectedcell;
    },
  },
  watch: {
    '$route.query.selectedcell': {
      handler() {
        // console.log(`OEEShiftwise Cell selection changed, refreshing data...: ${this.cellname}`);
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
  methods: {
    ...mapActions('cellwiseProductionDashboard', [
      'allShifts', 'getMachines', 'getReports', 'getFileData',
    ]),
    ...mapMutations('cellwiseProductionDashboard', ['setShifts']),

    async dummydata() {
      try {
        const shifts = await this.getFileData('jsondata/shifts.json');
        if (shifts) this.setShifts(shifts);
        const res = await this.getFileData('jsondata/oeeshiftwise.json');
        if (res) {
          this.machinenames = res.machinenames || [];
          const date = new Date().getTime() - 86400000;
          this.setTitle(date);
          this.setOptions(res.reportdata);
        }
      } catch (error) {
        this.setZeroState();
      }
    },
    async fetchData() {
      if (this.loading) return;
      this.loading = true;

      try {
        // const baseTime = this.currentDate || new Date().setHours(0, 0, 0, 0);
        const baseTime = this.serverTime ? new Date(this.serverTime)
          .setHours(0, 0, 0, 0) : new Date().setHours(0, 0, 0, 0);
        const starttime = baseTime - 86400000;
        this.setTitle(starttime);

        const dateObj = new Date(starttime);
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const yyyymmddDate = parseInt(`${year}${month}${day}`, 10);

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
          // console.warn('OEEShiftwise: Waiting for Infinity user state...');
          this.setZeroState();
          this.loading = false;
          return;
        }

        const payload = {
          siteid: activeSite,
          start: yyyymmddDate,
          end: yyyymmddDate,
          singledaterange: false,
          all: true,
        };
        // if (this.cellname) {
        //   payload.machinecell = this.cellname;
        // }

        // // console.log('OEEShiftwise sending payload to DB:', payload);

        // 5. FETCH DATA
        const reportName = 'shiftwisemachineperformance';
        const result = await this.getReports({ reportName, payload });
        if (result) {
          const parsedResult = typeof result === 'string' ? JSON.parse(result) : result;
          let finalData = parsedResult.reportData || parsedResult;

          if (typeof finalData === 'string' && finalData !== '') {
            finalData = JSON.parse(finalData);
          }

          if (finalData && !Array.isArray(finalData) && finalData.machines) {
            finalData = finalData.machines;
          }
          // console.log('Shiftwise Data Arrived:', finalData);

          if (finalData && finalData.length > 0) {
            this.setOptions(finalData);
          } else {
            this.setZeroState();
          }
        } else {
          this.setZeroState();
        }
      } catch (e) {
        // console.error('OEEShiftwise Fetch Failed:', e);
        this.setZeroState();
      } finally {
        this.loading = false;
      }
    },
    setOptions(data) {
      if (!data || !Array.isArray(data)) return;

      // 1. Get sorted shifts from Vuex
      const filtershifts = this.shifts ? this.shifts.filter((s) => s.type === 'shift') : [];
      const sortedShift = filtershifts.sort((a, b) => a.sortindex - b.sortindex);
      // Look for s.shift, and filter out any undefined values!
      let shiftnames = sortedShift.map((s) => s.shift || s.shiftname).filter(Boolean);

      // If Vuex has no shifts, extract them dynamically from the database report
      if (shiftnames.length === 0) {
        shiftnames = [...new Set(data.map((d) => d.shift
         || d.shiftName || d.shiftname))].filter(Boolean);
      }

      if (shiftnames.length === 0) {
        shiftnames = ['Shift 1', 'Shift 2', 'Shift 3'];
      }

      const uniqueShifts = [...new Set(shiftnames)];
      const colors = ['#21CE99', '#FFDA6B', '#627EEA', '#B6A481', '#EB7D53'];

      const series = uniqueShifts.map((s, i) => ({
        color: colors[i % colors.length],
        name: s,
        data: [],
      }));

      uniqueShifts.forEach((shift, shiftIndex) => {
        this.machinenames.forEach((machine) => {
          let oee = 0;
          data.forEach((d) => {
            const rowShift = d.shift || d.shiftName || d.shiftname;
            if ((d.machinename === machine || d.machinecode === machine) && rowShift === shift) {
              oee = d.oee || d.OEE || 0;
            }
          });
          const oeeinper = Number.isNaN(oee) ? 0 : Math.round(oee * 100) / 100;
          series[shiftIndex].data.push(oeeinper);
        });
      });

      // Filter out machines that have 0% OEE across ALL shifts
      const activeMachineIndices = [];
      this.machinenames.forEach((_, index) => {
        // Check if at least one shift has data > 0 for this machine
        const hasData = series.some((s) => s.data[index] > 0);
        if (hasData) {
          activeMachineIndices.push(index);
        }
      });

      let finalCategories = [];
      let finalSeries = [];

      if (activeMachineIndices.length === 0) {
        // Failsafe: If NOTHING ran today, just show a blank layout
        finalCategories = ['No Production'];
        finalSeries = uniqueShifts.map((s, i) => ({
          color: colors[i % colors.length], name: s, data: [0],
        }));
      } else {
        // Map the filtered, active machines to the final renderer!
        finalCategories = activeMachineIndices.map((i) => this.machinenames[i]);
        finalSeries = series.map((s) => ({
          ...s,
          data: activeMachineIndices.map((i) => s.data[i]),
        }));
      }

      // Pass the cleaned data AND the filtered categories to the renderer
      this.applyPlotLinesAndRender(finalSeries, finalCategories);
    },
    setZeroState() {
      const filtershifts = this.shifts ? this.shifts.filter((s) => s.type === 'shift') : [];
      const sortedShift = filtershifts.sort((a, b) => a.sortindex - b.sortindex);
      // Extract s.shift properly here as well
      let shiftnames = [...new Set(sortedShift.map((s) => s.shift || s.shiftname))].filter(Boolean);

      if (shiftnames.length === 0) {
        shiftnames = ['Shift 1', 'Shift 2', 'Shift 3'];
      }

      const colors = ['#21CE99', '#FFDA6B', '#627EEA', '#B6A481', '#EB7D53'];
      const series = shiftnames.map((s, i) => ({
        color: colors[i % colors.length],
        name: s, // This will now perfectly say "Shift 1" instead of undefined!
        data: this.machinenames && this.machinenames.length > 0
          ? this.machinenames.map(() => 0)
          : [0],
      }));

      this.applyPlotLinesAndRender(series);
    },
    // setOptions(data) {
    //   if (!data || !Array.isArray(data)) return;

    //   // 1. Get sorted shifts from Vuex
    //   const filtershifts = this.shifts ? this.shifts.filter((s) => s.type === 'shift') : [];
    //   const sortedShift = filtershifts.sort((a, b) => a.sortindex - b.sortindex);
    //   let shiftnames = sortedShift.map((s) => s.shiftname);

    //   // If Vuex has no shifts, extract them dynamically from the database report!
    //   if (shiftnames.length === 0) {
    //     shiftnames = [...new Set(data.map((d) => d.shift || d.shiftName))].filter(Boolean);
    //   }

    //   const uniqueShifts = [...new Set(shiftnames)];
    //   const colors = ['#21CE99', '#FFDA6B', '#627EEA', '#B6A481', '#EB7D53'];

    //   // 2. Initialize the series payload for Highcharts
    //   const series = uniqueShifts.map((s, i) => ({
    //     color: colors[i % colors.length],
    //     name: s,
    //     data: [],
    //   }));

    //   // 3.Map the data specifically to the filtered Vuex machines
    //   uniqueShifts.forEach((shift, shiftIndex) => {
    //     this.machinenames.forEach((machine) => {
    //       let oee = 0;

    //       // Find the exact match for this specific machine & specific shift
    //       data.forEach((d) => {
    //         const rowShift = d.shift || d.shiftName; // Custom reports sometimes change this key
    //         if (d.machinename === machine && rowShift === shift) {
    //           oee = d.oee || d.OEE || 0;
    //         }
    //       });

    //       // Round it to 2 decimal places and push directly to the current shift's array
    //       const oeeinper = Number.isNaN(oee) ? 0 : Math.round(oee * 100) / 100;
    //       series[shiftIndex].data.push(oeeinper);
    //     });
    //   });

    //   // 4. Send to the renderer
    //   this.applyPlotLinesAndRender(series);
    // },

    // setZeroState() {
    //   const filtershifts = this.shifts ? this.shifts.filter((s) => s.type === 'shift') : [];
    //   const sortedShift = filtershifts.sort((a, b) => a.sortindex - b.sortindex);
    //   let shiftnames = [...new Set(sortedShift.map((s) => s.shiftname))];

    //   if (shiftnames.length === 0) {
    //     shiftnames = ['Shift 1', 'Shift 2', 'Shift 3'];
    //   }

    //   const colors = ['#21CE99', '#FFDA6B', '#627EEA', '#B6A481', '#EB7D53'];
    //   const series = shiftnames.map((s, i) => ({
    //     color: colors[i % colors.length],
    //     name: s,
    //     data: this.machinenames && this.machinenames.length > 0
    //       ? this.machinenames.map(() => 0)
    //       : [0],
    //   }));

    //   this.applyPlotLinesAndRender(series);
    // },

    applyPlotLinesAndRender(series) {
      let lablecolor = '#FFFFFF';
      if (this.theme && this.theme.themes && this.activeTheme) {
        lablecolor = this.theme.themes[this.activeTheme].titlecolor;
      }

      const plotLines = [...this.plotLines];
      const greenVal = this.config.greaterthangreen || 80;
      const redVal = this.config.lessthanred || 60;

      plotLines[0].value = greenVal;
      plotLines[0].label.text = String(greenVal);
      plotLines[0].label.style.color = lablecolor;
      plotLines[1].value = redVal;
      plotLines[1].label.text = String(redVal);
      plotLines[1].label.style.color = lablecolor;

      const plotOptions = {
        series: {
          borderWidth: 0,
          pointPadding: 0,
          groupPadding: 0.05,
          dataLabels: {
            enabled: false,
            style: { textOutline: 'none' },
          },
        },
      };

      if (this.$refs.chart) {
        this.$refs.chart.assignData({
          series,
          plotLines,
          plotOptions,
          charttype: 'bar',
          categories: this.machinenames && this.machinenames.length > 0 ? this.machinenames : ['-'],
        });
      }
    },

    setTitle(val) {
      this.daterange = this.dateFormat(val);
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
