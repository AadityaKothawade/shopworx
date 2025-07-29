<template>
  <v-card flat style="height: 100%;">
    <v-card-text class="text-center" style="height: 100%;">
      <highcharts :options="downtimeByMachineOptions"
        style="height: 100%;" :key="uuid">
      </highcharts>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'DowntimeByMachine',
  components: {
  },
  data() {
    return {
      tab: 0,
      downtimeByMachineOptions: {},
      uuid: '',
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('bottleneckMachineTvDashboard', [
      'loading',
      'downtimeByMachine',
    ]),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    getColor(number) {
      let color = 'warning';
      if (number > 0) {
        color = 'success';
      } else if (number < 0) {
        color = 'error';
      }
      return color;
    },
    getIcon(number) {
      let icon = 'mdi-minus';
      if (number > 0) {
        icon = 'mdi-menu-up';
      } else if (number < 0) {
        icon = 'mdi-menu-down';
      }
      return icon;
    },
    setOptions(options) {
      const opt = { ...options };
      opt.title.style = {};
      opt.title.text = 'Downtime By Machine';
      opt.title.style = {
        color: this.isDark ? '#FFFFFF' : '#333333',
        fontSize: '1.5rem',
        fontFamily: 'Poppins, sans-serif',
      };
      opt.yAxis = options.yAxis.map((axis) => {
        const labels = {
          style: {
            color: this.isDark ? '#FFFFFF' : '#666666',
            fontSize: '1.2rem',
            fontFamily: 'Poppins, sans-serif',
          },
        };
        if (axis.labels) {
          return { ...axis, labels: { ...axis.labels, ...labels }, gridLineWidth: 0 };
        }
        return {
          ...axis,
          labels,
        };
      });
      opt.yAxis[0].title.text = 'Downtime (in mins)';
      opt.yAxis[0].gridLineWidth = 0;
      opt.yAxis[0].title.style = {
        color: this.isDark ? '#FFFFFF' : '#666666',
        fontSize: '1.2rem',
        fontFamily: 'Poppins, sans-serif',
      };
      opt.yAxis[1].title.text = 'Contribution %';
      opt.yAxis[1].gridLineWidth = 0;
      opt.yAxis[1].title.style = {
        color: this.isDark ? '#FFFFFF' : '#666666',
        fontSize: '1.2rem',
        fontFamily: 'Poppins, sans-serif',
      };
      opt.xAxis.labels = {};
      opt.xAxis.labels.style = {};
      opt.xAxis.labels.style = {
        color: this.isDark ? '#FFFFFF' : '#666666',
        fontSize: '1.2rem',
        fontFamily: 'Poppins, sans-serif',
      };
      opt.series[0].color = '#063d90';
      opt.series[0].dataLabels = {
        enabled: true,
        format: '{y:.0f} %',
        verticalAlign: 'bottom',
        inside: true,
        style: {
          color: this.isDark ? '#FFFFFF' : '#666666',
          fontSize: '1.2rem',
          fontFamily: 'Poppins, sans-serif',
        },
      };
      opt.series[1].color = '#7cb5ec';
      opt.series[1].dataLabels = {
        enabled: true,
        format: '{y:.0f}',
        verticalAlign: 'bottom',
        inside: true,
        style: {
          color: this.isDark ? '#FFFFFF' : '#666666',
          fontSize: '1.2rem',
          fontFamily: 'Poppins, sans-serif',
        },
      };
      this.uuid = this.createUUID();
      return opt;
    },
    createUUID() {
      let dt = new Date().getTime();
      const replacer = (c) => {
        const r = Math.floor((dt + Math.random() * 16) % 16);
        dt = Math.floor(dt / 16);
        if (c === 'x') {
          return r.toString(16);
        }
        return ((r % 4) + 8).toString(16);
      };
      const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, replacer);
      this.uuid = uuid;
    },
  },
  mounted() {
    this.createUUID();
    window.addEventListener('resize', this.createUUID);
  },
  watch: {
    downtimeByMachine(val) {
      this.downtimeByMachineOptions = this.setOptions(val);
    },

    isDark() {
      this.downtimeByReasonOptions = this.setOptions(this.downtimeByReason);
    },
  },
};
</script>

<style>
.v-progress-circular .v-progress-circular__info {
  display: block;
}
</style>
