<template>
  <div ref="chartContainer" style="width: 100%; height: 100%;">
    <highcharts class="mt-4" :options="options" ref="aChart"
     style="width: 100%; height: 100%;"></highcharts>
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
    this.initResizeObserver();
  },
  beforeDestroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
  },
  data() {
    return {
      resizeObserver: null,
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
            color: '#333',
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
        // Part-specific overrides
    if (key.includes('5001-GEN3')) return 'rgba(3, 139, 190)';
    if (key.includes('5002-GEN3')) return 'rgba(95,78,148)';
    if (key.includes('5001-EBNA')) return 'rgba(95, 245, 242)';
    if (key.includes('Cylinder Block')) return 'rgba(255, 140, 0)';
    if (key.includes('Cylinder Head')) return 'rgba(153, 50, 204)';
    if (key.includes('Crank Shaft')) return 'rgba(100, 149, 237)';
    if (key.includes('6001')) return 'rgba(127, 255, 0)';
    if (key.includes('6008')) return 'rgba(250, 235, 215)';
    if (key.includes('3011')) return 'rgba(238, 130, 238)';
    if (key.includes('3012')) return 'rgba(60, 179, 113)';
    if (key.includes('NA')) return 'rgba(146, 149, 158)';

    // Fallback to predefined or random color
    return colors[key] || this.getRandomColor();
      // return colors[key] || '#888888';
    },
getRandomColor() {
    // Generate random but soft colors
    const r = Math.floor(Math.random() * 200);
    const g = Math.floor(Math.random() * 200);
    const b = Math.floor(Math.random() * 200);
    return `rgba(${r},${g},${b},0.8)`;
  },

    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
createSeries() {
  console.log('==========this.thisMachines ========>', this.thisMachines);
  const grouped = {};
  const shiftSet = new Set();
  const partSet = new Set();

  // Group data by machine → shift → part
  this.thisMachines.forEach((entry) => {
    shiftSet.add(entry.shift);
    partSet.add(entry.partname);
    if (!grouped[entry.machinename]) {
      grouped[entry.machinename] = {};
    }
    if (!grouped[entry.machinename][entry.shift]) {
      grouped[entry.machinename][entry.shift] = {};
    }
    grouped[entry.machinename][entry.shift][entry.partname] = {
      produced: entry.produced,
      target: entry.target,
    };
  });

  const shifts = Array.from(shiftSet).sort();
  const partnames = Array.from(partSet).sort();
  const categories = Object.keys(grouped);
  const series = [];

  shifts.forEach((shift) => {
    // Target line (as before)
    const targetData = categories.map((machine) => {
      const machineShift = grouped[machine][shift];
      if (machineShift) {
        // take first available part's target (all parts same target per shift/machine)
        const firstPart = Object.values(machineShift)[0];
        return firstPart ? firstPart.target : 0;
      }
      return 0;
    });

    series.push({
      name: `${shift} - Target`,
      data: targetData,
      type: 'line',
      color: this.getColor(`${shift}-target`),
      marker: { enabled: true, radius: 3 },
      zIndex: 5,
      dataLabels: {
        enabled: true,
        style: { fontWeight: 'bold', color: '#000' },
        formatter: function () {
          return this.y;
        },
      },
    });

    // Produced → stacked by partname
    partnames.forEach((part) => {
      const producedData = categories.map((machine) => {
        const machineShift = grouped[machine][shift];
        const partData = machineShift ? machineShift[part] : null;
        return partData ? partData.produced : '';
      });

      series.push({
        name: `${shift} - ${part}`,
        data: producedData,
        type: 'column',
        stack: shift, // stack by shift
        color: this.getColor(`${shift}-${part}`),
        dataLabels: {
          enabled: true,
          style: { fontWeight: 'bold', color: '#000' },
          formatter: function () {
             return this.y && this.y !== 0 ? this.y : null;
          },
        },
      });
    });
  });

  this.options.xAxis.categories = categories;
  this.options.series = series;

  // enable stacking
  this.options.plotOptions.column = {
    stacking: 'normal',
  };

  this.$nextTick(() => this.reflowChart());
},
    // createSeries() {
    //   const grouped = {};
    //   const shiftSet = new Set();

    //   // Group data by machine and shift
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

    //   const shifts = Array.from(shiftSet).sort();
    //   const categories = Object.keys(grouped);
    //   const series = [];

    //   // Create Target (line) and Produced (column) series for each shift
    //   shifts.forEach((shift) => {
    //     const producedData = [];
    //     const targetData = [];

    //     categories.forEach((machine) => {
    //       const data = grouped[machine][shift] || { produced: 0, target: 0 };
    //       producedData.push(data.produced);
    //       targetData.push(data.target);
    //     });/* eslint-disable */  
    //     // Target as line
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
    //       dataLabels: {
    //         enabled: true,
    //         style: {
    //           fontWeight: 'bold',
    //           color: '#000',
    //         },
    //         formatter: function () {
    //           return this.y;
    //         },
    //       },
    //     });

    //     // Produced as column
    //     series.push({
    //       name: `${shift} - Produced`,
    //       data: producedData,
    //       type: 'column',
    //       color: this.getColor(`${shift}-produced`),
    //       dataLabels: {
    //         enabled: true,
    //         style: {
    //           fontWeight: 'bold',
    //           color: '#000',
    //         },
    //         formatter: function () {
    //           return this.y;
    //         },
    //       },
    //     });
    //   });

    //   this.options.xAxis.categories = categories;
    //   this.options.series = series;
    //   this.$nextTick(() => this.reflowChart());
    // },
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
