<template>
  <div style="position: relative;">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.config.machine.name }} Quality
    </h1>

    <widget-loading :scale="scale" v-if="loading" />

    <highcharts
      ref="chart"
      :key="uuid"
      :options="options"
      :style="`height: 100%; padding-bottom: calc(${scale} * 2.8rem);`"
      v-else
    ></highcharts>
    <div
      :style="`display: flex; margin-top: calc(${scale} * -3.4rem); border-top: 1px solid #ccc;`"
    >
      <date-range-selector @selected="fetchData" :scale="scale" :config="data.config" />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import DateRangeSelector from '@/components/custom-dashboard/other/DateRangeSelector.vue';
import WidgetLoading from '@/components/custom-dashboard/other/WidgetLoading.vue';

/* eslint-disable */
export default {
  name: 'machine-quality-widget',
  props: ['data', 'scale', 'render'],
  components: {
    DateRangeSelector,
    WidgetLoading,
  },
  data() {
    return {
      uuid: null,
      options: {
        title: {
          text: "",
          style: {
            color: "#333333"
          }
        },
        chart: {
          type :"column"
        },
        tooltip: {
          shared: true
        },
        yAxis: [{
          title: {
            text: ""
          },
          labels: {
            style: {
              color: "#666666"
            }
          }
        },
        {
          title: {
            text: ""
          },
          minPadding: 0,
          maxPadding: 0,
          max: 100,
          min: 0,
          opposite: true,
          labels: {
            format: "{value}%",
            style: {
              color:"#666666"
            }
          }
        }],
        xAxis: {
          categories: [
            '08: 00 - 09: 00',
            '09: 00 - 10: 00',
            '10: 00 - 11: 00',
            '11: 00 - 12: 00',
          ],
          crosshair: true,
          labels: {
            style: {
              color: "#666666",
            }
          }
        },
        series: [{
          type: "pareto",
          showInLegend: false,
          name: "Pareto",
          yAxis: 1,
          zIndex: 10,
          baseSeries: 1,
          tooltip: {
            valueDecimals: 2,
            valueSuffix: "%",
          },
        },
        {
          name: "Rejection (in quntity)",
          type: "column",
          showInLegend: false,
          data: [300, 150, 200],
        },
        {
          name: "Scrap (in weight)",
          type: "column",
          showInLegend: false,
          data: [324, 124, 547, 221],
        },
        {
          name: "Rework (in quntity)",
          type: "column",
          showInLegend: false,
          data: [100, 0, 0, 201],
        }
      ]},
      loading: false,
    };
  },
  watch: {
    render() {
      if (this.render && this.checkData !== JSON.stringify(this.data)) {
        this.createUUID();
      }
    },
    isMobile() {
      this.createUUID();
    },
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('user', ['activeSite']),
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  mounted() {
    this.checkData = JSON.stringify({...this.data});
  },

  methods: {
    ...mapActions('report', ['executeReport']),
    createUUID() {
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
      });
      this.uuid =  uuid;
      this.checkData = JSON.stringify({...this.data});
    },
    setOptions(options) {
      const opt = { ...options };
      opt.title.style = {};
      opt.title.text = this.$t(`${options.title.text}`);
      opt.title.style.color = this.isDark ? '#FFFFFF' : '#333333';
      opt.yAxis = options.yAxis.map((axis) => {
        const labels = {
          style: { color: this.isDark ? '#FFFFFF' : '#666666' },
        };
        if (axis.labels) {
          return { ...axis, labels: { ...axis.labels, ...labels } };
        }
        return {
          ...axis,
          labels,
        };
      });
      opt.xAxis.labels = {};
      opt.xAxis.labels.style = {};
      opt.xAxis.labels.style.color = this.isDark ? '#FFFFFF' : '#666666';
      return opt;
    },

    dateFormat(date) {
      let year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      let month = new Intl.DateTimeFormat('en', { month: 'numeric' }).format(date);
      let day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      return `${year}-${month}-${day}`;
    },

    async fetchData(value) {
      let obj = value.object;
      this.$emit('updateConfig', value.config);
      this.loading = true;
      let reportName = '';

      if (obj.aggregate === 'HOURLY') {
        reportName = 'hourlymachinequalitywidget';
      } else if (obj.aggregate === 'SHIFTWISE') {
        reportName = 'shiftwisemachinequalitywidget';
      } else if (obj.aggregate === 'DAILY') {
        reportName = 'daywisemachinequalitywidget';
      } else if (obj.aggregate === 'WEEKLY') {
        reportName = 'weekwisemachinequalitywidget';
      } else {
        reportName = 'monthwisemachinequalitywidget';
      }
      const payload = {
        siteid: this.activeSite,
        start: parseInt(obj.start),
        end: parseInt(obj.end),
        machineVal: this.data.config.machine.name,
      };

      const response = await this.executeReport({
        reportName,
        payload,
      });

      if (response) {
        const result = JSON.parse(response);
        let seriesData = [result.chartOptions.series[0]];
        this.data.config.qualityOption.forEach((obj) => {
          const seriesFond = result.chartOptions.series.find((item) => {
            let name = item.name.substring(0, obj.length);
            return name === obj
          });
          seriesData.push(seriesFond);
        })

        result.chartOptions.series = seriesData;
        this.options = this.setOptions(result.chartOptions);
        this.loading = false;
      }
    },
  }
};
</script>
