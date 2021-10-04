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
      options: {},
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
