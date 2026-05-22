<template>
  <v-card
    flat
    outlined
    rounded="lg"
    color="cardbg"
    height="100%"
    class="flex"
    elevation="10"
  >
    <v-card-title
      color="primary"
      :style="`
        padding: calc(${scale} * 0.4rem);
        line-height: calc(${scale} * 0.75rem);
        font-size: calc(${scale} * 0.7rem);
      `"
      class="font-weight-medium titlecolor--text d-flex justify-space-between"
    >
      <span :style="`font-size: calc(${scale} * 0.7rem);`">
        {{ title }}
      </span>
      <span class="subtitlecolor--text">{{ daterange }}</span>
    </v-card-title>
    <v-card-text style="height: 92%; padding: 0; padding-left: 8px; line-height: normal;">
      <WidgetLoading v-if="loading" />
      <v-window v-model="onboarding" style="height: 100%;" v-else>
        <v-window-item
          style="height: 100%;"
          :key="`winitem-${i}`"
          v-for="(chartoption, i) in chartOptions"
        >
          <div
            class="d-flex"
            style="align-items: center;"
            v-for="(chart, i) in chartoption"
            :key="i"
            :style="`height: ${chartHeight}%;`"
          >
            <span
              class="titlecolor--text"
              :style="`font-size: calc(${scale} * 0.7rem); width: calc(${scale} * 3rem)`"
            >
              {{ chart.machinename }}
            </span>
            <highcharts
              :options="chart.options"
              style="height: 100%; width: 100%;"
              :key="`${uuid}${i}`"
            ></highcharts>
          </div>
        </v-window-item>
      </v-window>
    </v-card-text>
    <v-card-actions class="justify-space-between pa-0" style="height: 2%;">
      <v-btn
        text
        @click="prev"
        class="pa-0"
        :style="`min-width: 0; height: calc(${scale} * 20px)`"
      >
        <v-icon :size="scale * 16">mdi-chevron-left</v-icon>
      </v-btn>
      <v-item-group
        v-model="onboarding"
        class="text-center"
        mandatory
      >
        <v-item
          v-for="n in chartOptions.length"
          :key="`btn-${n}`"
          v-slot="{ active, toggle }"
        >
          <v-btn
            :input-value="active"
            icon
            @click="toggle"
            class="pa-0"
            :style="`min-width: 0; height: calc(${scale} * 18px); width: calc(${scale} * 18px)`"
          >
            <v-icon :size="scale * 18">mdi-record</v-icon>
          </v-btn>
        </v-item>
      </v-item-group>
      <v-btn
        text
        @click="next"
        class="pa-0"
        style="min-width: 0; height: 24px;"
      >
        <v-icon :size="scale * 16">mdi-chevron-right</v-icon>
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import WidgetLoading from './WidgetLoading.vue';

export default {
  name: 'MachinewiseChart',
  props: {
    title: {
      type: String,
    },
    daterange: {
      type: String,
    },
    scale: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    WidgetLoading,
  },
  data() {
    return {
      onboarding: 0,
      uuid: 'uuid',
      chartOptions: [],
      chartHeight: 9,
      timeInterval: null,
    };
  },
  computed: {
    ...mapState('cellwiseDowntimeDashboard', ['config', 'theme']),
    activeTheme() {
      return (this.theme && this.theme.isDark) ? 'dark' : 'light';
    },
    slidetime() {
      const seconds = (this.config && this.config.last7DaysWidgetSlideTimeSec) || 10;
      return seconds * 1000;
    },
  },
  watch: {
    scale(val) {
      this.adjustSize(val);
      this.createUUID();
    },
    activeTheme() {
      this.adjustSize(this.scale);
      this.createUUID();
    },
  },
  mounted() {
    this.slideInterval();
  },
  methods: {
    assignData(result) {
      if (result.length > 0) {
        this.chartHeight = 100 / result[0].length;
      }
      this.chartOptions = result;
      this.adjustSize(this.scale);
      this.createUUID();
    },
    adjustSize(scale) {
      if (this.chartOptions.length > 0) {
        const lablesize = 9 * scale;
        const datalablesize = 8 * scale;
        const padding = 15 * scale;

        const isDark = this.$vuetify.theme.dark;
        const themes = this.theme && this.theme.themes;
        const currentTheme = themes && themes[isDark ? 'dark' : 'light']
          ? themes[isDark ? 'dark' : 'light']
          : { titlecolor: isDark ? '#FFFFFF' : '#15191E' };

        // Clean color resolution to satisfy ESLint
        let textColor = currentTheme.titlecolor;
        if (isDark) {
          textColor = '#FFFFFF';
        } else if (textColor === '#FFFFFF') {
          textColor = '#15191E';
        }

        const gridColor = isDark ? '#495767' : '#E0E0E0';
        const dataLabelColor = isDark ? '#FFFFFF' : '#000000';

        const xlabels = {
          reserveSpace: true,
          y: padding,
          style: {
            color: textColor,
            fontSize: `${lablesize}px`,
            fontWeight: 'normal',
            fontFamily: 'inherit',
          },
        };
        const ylables = {
          style: {
            color: textColor,
            fontSize: `${lablesize}px`,
            fontWeight: 'normal',
            fontFamily: 'inherit',
          },
        };

        this.chartOptions.forEach((chartoption, i) => {
          const newOptions = [...chartoption];
          chartoption.forEach((chart, j) => {
            newOptions[j].options.xAxis.labels = xlabels;
            newOptions[j].options.yAxis.labels = ylables;
            newOptions[j].options.yAxis.gridLineColor = gridColor;
            newOptions[j].options.plotOptions.series.dataLabels = {
              enabled: true,
              style: {
                fontSize: `${datalablesize}px`,
                color: dataLabelColor,
                textOutline: 'none',
                fontWeight: 'normal',
                fontFamily: 'inherit',
              },
            };
          });
          this.chartOptions[i] = newOptions;
        });
      }
    },
    slideInterval() {
      clearInterval(this.timeInterval);
      this.timeInterval = setInterval(() => {
        this.next();
      }, this.slidetime);
    },
    next() {
      this.onboarding = this.onboarding + 1 === this.chartOptions.length
        ? 0
        : this.onboarding + 1;
    },
    prev() {
      this.onboarding = this.onboarding - 1 < 0
        ? this.chartOptions.length - 1
        : this.onboarding - 1;
    },
    createUUID() {
      /* eslint-disable */
      var dt = new Date().getTime();
      var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = (dt + Math.random()*16)%16 | 0;
        dt = Math.floor(dt/16);
        return (c=='x' ? r :(r&0x3|0x8)).toString(16);
      });
      this.uuid =  uuid;
    },
  },
};
</script>
<style lang="scss" scoped>
.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
