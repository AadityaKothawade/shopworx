<template>
  <div>
    <h1 :style="`font-size: calc(${scale} * 1rem);`">
      {{ data.config.machine.name}} OEE
    </h1>
    <widget-loading :scale="scale" v-if="loading" />
    <template v-else>
      <h1
        class="text-center"
        :style="`font-size: calc(${scale} * 1.2rem);`"
      >
        {{ machine.oee }}%
      </h1>
      <v-row
        no-gutters
        class="text-center"
        :style="`font-size: calc(${scale} * 1rem);`"
      >
        <v-col>
          {{ machine.a }}%
          <div>Availability</div>
        </v-col>
        <v-col>
          {{ machine.p }}%
          <div>Performance</div>
        </v-col>
        <v-col>
          {{ machine.q }}%
          <div>Quality</div>
        </v-col>
      </v-row>
      <highcharts
        ref="chart"
        :key="uuid"
        :options="options"
        :style="`height: 100%; padding-bottom: calc(${scale} * 8rem);`"
      ></highcharts>
    </template>
    <div
      :style="`display: flex; margin-top: calc(${scale} * -8rem); border-top: 1px solid #ccc;`"
    >
      <date-range-selector
        :scale="scale"
        @selected="fetchData"
        :config="data.config"
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import DateRangeSelector from '@/components/custom-dashboard/other/DateRangeSelector.vue';
import WidgetLoading from '@/components/custom-dashboard/other/WidgetLoading.vue';

/* eslint-disable */
export default {
  name: 'machine-oee-widget',
  props: ['data', 'scale', 'render'],
  components: {
    DateRangeSelector,
    WidgetLoading,
  },
  data() {
    return {
      uuid: null,
      machine: {
        oee: 92.4,
        a: 90.0,
        p: 88.2,
        q: 99.9,
      },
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

    async fetchData(value) {
      let obj = value.object;
      this.$emit('updateConfig', value.config);
      this.loading = true;
      let reportName = '';

      if (obj.aggregate === 'HOURLY') {
        reportName = 'hourlymachineoeewidget';
      } else if (obj.aggregate === 'SHIFTWISE') {
        reportName = 'shiftwisemachineoeewidget';
      } else if (obj.aggregate === 'DAILY') {
        reportName = 'daywisemachineoeewidget';
      } else if (obj.aggregate === 'WEEKLY') {
        reportName = 'weekwisemachineoeewidget';
      } else {
        reportName = 'monthwisemachineoeewidget';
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
        this.machine = {
          oee: data.oee ? data.oee : 0,
          a: data.availability ? data.availability : 0,
          p: data.performance ? data.performance : 0,
          q: data.quality ? data.quality : 0,
        };
        this.options = this.setOptions(data.chartOptions);
      }
      this.loading = false;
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
  }
};
</script>
