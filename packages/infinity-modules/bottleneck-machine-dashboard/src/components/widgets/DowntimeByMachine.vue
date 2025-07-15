<!-- eslint-disable -->
<template>
  <v-container fluid class="pa-0">
    <v-card flat>
      <!-- <v-card-title primary-title>
        {{ $t('shiftOee') }}
      </v-card-title> -->
      <v-card-text class="text-center">
        <v-row no-gutters>
          <v-col cols="12">
            <highcharts class="mt-4 w-100" :options="downtimeByMachineOptions"></highcharts>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-container>
</template>

 <!-- eslint-disable  -->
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
    };
  },
  computed: {
    ...mapState('helper', ['isDark']),
    ...mapState('bottleneckMachineDashboard', [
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
  },
  watch: {
    downtimeByMachine(val) {
      this.downtimeByMachineOptions = this.setOptions(val);
    },

    isDark() {
      // this.downtimeByMachineOptions = this.setOptions(this.downtimeByMachine);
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
