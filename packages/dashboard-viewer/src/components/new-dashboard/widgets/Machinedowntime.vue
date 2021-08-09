<template>
  <div style="position: relative;">
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.config.machine.name }} Downtime
    </h1>
    <v-container fill-height v-if="loading">
      <v-row
        align="center"
        justify="center"
      >
        <v-col cols="12" align="center">
          <v-progress-circular
            indeterminate
            color="primary"
            :size="60 * scale"
          ></v-progress-circular>
        </v-col>
      </v-row>
    </v-container>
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
import DatePicker from 'vue2-datepicker';
import 'vue2-datepicker/index.css';
import DateRangeSelector from '@/components/new-dashboard/other/DateRangeSelector.vue';

/* eslint-disable */
export default {
  name: 'machine-downtime-widget',
  props: ['data', 'scale', 'render', 'preview'],
  components: {
    DatePicker,
    DateRangeSelector,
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
        reportName = 'hourlymachinedowntimewidget';
      } else if (obj.aggregate === 'SHIFTWISE') {
        reportName = 'shiftwisemachinedowntimewidget';
      } else if (obj.aggregate === 'DAILY') {
        reportName = 'daywisemachinedowntimewidget';
      } else if (obj.aggregate === 'WEEKLY') {
        reportName = 'weekwisemachinedowntimewidget';
      } else {
        reportName = 'monthwisemachinedowntimewidget';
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
        const data = JSON.parse(response);
        this.options = this.setOptions(data.chartOptions);
        this.loading = false;
      }
    }
  }
};
</script>
