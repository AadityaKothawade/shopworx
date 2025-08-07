<!-- eslint-disable  -->
<template>
  <div ref="chartContainer" style="width: 100%; height: 100%;">
    <highcharts
      class="mt-4"
      :options="options"
      ref="aChart"
      style="width: 100%; height: 100%;"
    ></highcharts>
  </div>
</template>

<!-- eslint-disable  -->
<script>
import { mapState } from 'vuex';

export default {
  name: 'cumulative',
  props: {
    thisMachines: {
      type: Array,
      required: true,
    },
  },
  mounted() {
    this.chart = this.$refs.aChart.chart;
    this.createSeries();
     this.initResizeObserver(); // 👈 Add this
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect(); // 👈 Cleanup
  },
  data() {
    return {
        resizeObserver: null, // 👈 Add resizeObserver
      chart: null,
      options: {
        chart: {
          type: 'column',
            style: {
          fontFamily: 'Poppins, sans-serif',
         },
        },
        title: {
          text: 'Shift Wise Production Count',
          style: {
            color: '',
          },
        },
        plotOptions: {
          series: {
            grouping: true,
            borderWidth: 0,
          },
        },
        // legend: {
        //   enabled: false,
        // },
        legend: {
          enabled: true,
          align: 'center',
          verticalAlign: 'bottom',
          layout: 'horizontal',
          itemStyle: {
            color: '#333', // You can change this based on dark/light theme
            fontWeight: 'bold',
          },
        },
        tooltip: {
          shared: true,
        },
        xAxis: {
          type: 'category',
          labels: {
            style: {
              color: '',
            },
          },
        },
        yAxis: [
          {
            title: {
              text: null,
            },
            labels: {
              style: {
                color: '',
              },
            },
          },
        ],
        series: [{}],
      },
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('kpiDashboard', ['thisDate', 'thisShift']),
  },
  methods: {
    getColor(key) {
  const colors = {
    'Shift A-target': '#3D519D',
    'Shift A-produced': '#3D519D',
    'Shift B-target': '#1CA4D7',
    'Shift B-produced': '#1CA4D7',
    'Shift C-target': '#5F4E94',
    'Shift C-produced': '#5F4E94',
  };
  return colors[key] || '#888888'; // fallback color
},

    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
// createSeries() {
//   const grouped = {};
//   const shiftSet = new Set();

//   // Step 1: Group data by machine name and shift
//   this.thisMachines.forEach((entry) => {
//     shiftSet.add(entry.shift);
//     if (!grouped[entry.machinename]) {
//       grouped[entry.machinename] = {};
//     }
//     grouped[entry.machinename][entry.shift] = {
//       produced: entry.produced,
//       target: entry.target,
//     };
//   });

//   const shifts = Array.from(shiftSet).sort(); // Ensure consistent order
//   const categories = Object.keys(grouped); // Machines
//   const series = [];

//   // Step 2: For each shift, create Target (as line) and Produced (as column)
//   shifts.forEach((shift) => {
//     const producedData = [];
//     const targetData = [];

//     categories.forEach((machine) => {
//       const data = grouped[machine][shift] || { produced: 0, target: 0 };
//       producedData.push(data.produced);
//       targetData.push(data.target);
//     });

//     // Target series (as line)
//     series.push({
//       name: `${shift} - Target`,
//       data: targetData,
//       type: 'line',
//       color: this.getColor(`${shift}-target`),
//       marker: {
//         enabled: true,
//         radius: 3,
//       },
//       zIndex: 5,
//     });

//     // Produced series (as column)
//     series.push({
//       name: `${shift} - Produced`,
//       data: producedData,
//       type: 'column',
//       color: this.getColor(`${shift}-produced`),
//     });
//   });

//   this.options.xAxis.categories = categories;
//   this.options.series = series;
// },
createSeries() {
  const grouped = {};
  const shiftSet = new Set();

  // Group data by machine and shift
  this.thisMachines.forEach((entry) => {
    shiftSet.add(entry.shift);
    if (!grouped[entry.machinename]) {
      grouped[entry.machinename] = {};
    }
    grouped[entry.machinename][entry.shift] = {
      produced: entry.produced,
      target: entry.target,
    };
  });

  const shifts = Array.from(shiftSet).sort();
  const categories = Object.keys(grouped);
  const series = [];

  // Create Target (line) and Produced (column) series for each shift
  shifts.forEach((shift) => {
    const producedData = [];
    const targetData = [];

    categories.forEach((machine) => {
      const data = grouped[machine][shift] || { produced: 0, target: 0 };
      producedData.push(data.produced);
      targetData.push(data.target);
    });

    // Target as line
    series.push({
      name: `${shift} - Target`,
      data: targetData,
      type: 'line',
      color: this.getColor(`${shift}-target`),
      marker: {
        enabled: true,
        radius: 3,
      },
      zIndex: 5,
      dataLabels: {
        enabled: true,
        style: {
          fontWeight: 'bold',
          color: '#000',
        },
        formatter: function () {
          return this.y;
        },
      },
    });

    // Produced as column
    series.push({
      name: `${shift} - Produced`,
      data: producedData,
      type: 'column',
      color: this.getColor(`${shift}-produced`),
      dataLabels: {
        enabled: true,
        style: {
          fontWeight: 'bold',
          color: '#000',
        },
        formatter: function () {
          return this.y;
        },
      },
    });
  });

  this.options.xAxis.categories = categories;
  this.options.series = series;
  this.$nextTick(() => this.reflowChart());
},
 initResizeObserver() {
      this.resizeObserver = new ResizeObserver(() => {
        this.reflowChart();
      });
      if (this.$refs.chartContainer) {
        this.resizeObserver.observe(this.$refs.chartContainer);
      }
    },
    reflowChart() {
      this.$nextTick(() => {
        const chartInstance = this.$refs.aChart?.chart;
        if (chartInstance?.reflow) chartInstance.reflow();
      });
    },
  },
  watch: {
    thisMachines: {
      deep: true,
      handler() {
        this.createSeries();
      },
    },
    isDark: {
      immediate: true,
      handler(val) {
        const color = val ? '#FFFFFF' : '#333333';
        const labelColor = val ? '#FFFFFF' : '#666666';
        const seriesColor = val ? '#21C77C' : '#354493';

        this.options.title.style.color = color;
        this.options.yAxis[0].labels.style.color = labelColor;
        this.options.xAxis.labels.style.color = labelColor;
        if (this.options.series[0]) {
          this.options.series[0].color = seriesColor;
        }
      },
    },
  },
};
</script>
