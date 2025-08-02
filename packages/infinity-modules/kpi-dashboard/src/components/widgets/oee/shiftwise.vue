<!-- eslint-disable  -->
<template>
  <highcharts
    class="mt-4"
    :options="options"
    ref="aChart"
  ></highcharts>
</template>
<!-- eslint-disable  -->
<script>
import { mapState } from 'vuex';

export default {
  name: 'Shift Wise OPE (%)',
  props: {
    thisMachines: {
      type: Array,
      required: true,
    },
  },
  mounted() {
    this.chart = this.$refs.aChart.chart;
    this.createSeries();
  },
  data() {
    return {
      chart: null,
      options: {
        chart: {
          type: 'column',
        },
        title: {
          text: 'shiftwise  (%)',
          style: {
            color: '',
          },
        },
        // plotOptions: {
        //   series: {
        //     grouping: true,
        //     borderWidth: 0,
        //   },
        // },
        plotOptions: {
          series: {
            grouping: true,
            borderWidth: 0,
            dataLabels: {
              enabled: true,
              format: '{y}', // Show value with % symbol
              style: {
                color: '#000000', // Set to '#FFFFFF' for dark background
                textOutline: 'none',
                fontWeight: 'bold',
              },
            },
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
  categories: [], // gets filled by `createSeries()`
  labels: {
    rotation: -45,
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
        series: [],
      },
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('kpiDashboard', ['thisDate', 'thisShift']),
  },
  methods: {
    roundOff(val) {
      if (val || val === 0) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
createSeries() {

   const shiftColors = {
    "Shift A": '#3D519D',
    "Shift B": '#1CA4D7', 
    "Shift C": '#5F4E94', 
  };
  // Step 1: Get unique date+shift combinations
  const dateShiftKeys = [
    ...new Set(this.thisMachines.map(m => `${m.date} ${m.shift}`)),
  ];

  // Step 2: Get unique machine names
  const machineNames = [
    ...new Set(this.thisMachines.map(m => m.machinename)),
  ];

  // Step 3: Prepare one series per date+shift
  const series = dateShiftKeys.map((key, idx) => {
    //  const [date, shift] = key.split(' '); // Extract shift
    const shift = key.substring(key.lastIndexOf(' ') + 1); // gets "A", "B", "C"
const fullShift = `Shift ${shift}`; // rebuild full shift name like "Shift A"
    const data = machineNames.map(machine => {
      const entry = this.thisMachines.find(
        m => m.machinename === machine && `${m.date} ${m.shift}` === key
      );
      return {
        name: machine,
        y: entry ? this.roundOff(entry.a) : 0,
      };
    });

    return {
      name: key, // series name = date + shift
      data,
      // Distinct color for each bar group
      color: shiftColors[fullShift] || '#999999',
    };
  });

  // Step 4: Update chart
  this.options.xAxis.categories = machineNames;
  this.options.series = series;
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
        if (val) {
          this.options.title.style.color = '#FFFFFF';
          this.options.yAxis[0].labels.style.color = '#FFFFFF';
          this.options.xAxis.labels.style.color = '#FFFFFF';
          if (this.options.series[0]) {
            this.options.series[0].color = '#21C77C';
          }
        } else {
          this.options.title.style.color = '#333333';
          this.options.yAxis[0].labels.style.color = '#666666';
          this.options.xAxis.labels.style.color = '#666666';
          if (this.options.series[0]) {
            this.options.series[0].color = '#354493';
          }
        }
      },
    },
  },
};
</script>
