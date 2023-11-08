<template>
  <div :class="theme.isDark ? '' : 'grey lighten-5'">
    <portal to="dashboard-title">
      {{$t('doverProductivityMetricsDashboard.title')}}
    </portal>
    <v-container
      fluid
      grid-list-lg
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      style="height: 100%;"
      :style="isFullscreen || isTV ? 'padding: 5px' : 'padding: 0px'"
      v-resize="onResize"
    >
      <div :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`">
        <v-row no-gutters style="height: 100%;">
          <v-col style="height: 100%;">
            <v-row
              no-gutters
              class="rowheight"
              style="margin: 0px -5px 0px; padding: 0px 0px 10px"
            >
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.manpowerMTD')"
                :data="manpowerMTD"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.productPerPersonDispenser')"
                :data="productPerPersonDispenser"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.productPerPersonMeter')"
                :data="productPerPersonMeter"
                chartType="singleColumn"/>
              </v-col>
            </v-row>
            <v-row
              no-gutters
              class="rowheight"
              style="margin: 0px -5px 0px; padding: 0px 0px 10px"
            >
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.shortageMTD')"
                :data="shortageMTD"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.shortageYTD')"
                :data="shortageYTD"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.availabilityMTD')"
                :data="availabilityMTD"
                chartType="singleColumn"/>
              </v-col>
            </v-row>
            <v-row
              no-gutters
              class="rowheight"
              style="margin: 0px -5px 0px; padding: 0px 0px 10px"
            >
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.qualityMTD')"
                :data="qualityMTD"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.oeeMTD')"
                :data="oeeMTD"
                chartType="singleColumn"/>
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <chart-container
                :scale="scale"
                :title="$t('doverProductivityMetricsDashboard.oeeYTD')"
                :data="oeeYTD"
                chartType="singleColumn"/>
              </v-col>
            </v-row>
          </v-col>
        </v-row>

      </div>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="margin-top: 0px;"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
      />
      <v-toolbar-title
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <span class="headline font-weight-medium">
        {{ now }} | {{currentShift}}
      </span>
    </v-app-bar>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import ChartContainer from '../components/widgets/ChartContainer.vue';

export default {
  name: 'DashboardView',
  inject: ['theme'],
  data() {
    return {
      now: null,
      width: 100,
      height: 100,
      ratio: 16 / 9,
      month: [],
      week: [],
      scale: 1,
    };
  },
  components: {
    ChartContainer,
  },
  async created() {
    await this.getServerTime();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  async mounted() {
    this.getMe();
    this.onResize();
    this.intervalTime = setInterval(() => {
      this.getServerTime();
    }, 60000);
  },
  beforeDestroy() {
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('user', ['activeSite']),
    ...mapState('doverProductivityMetricsDashboard', ['currentTime', 'currentShift', 'manpowerMTD', 'productPerPersonDispenser', 'productPerPersonMeter', 'shortageMTD', 'shortageYTD', 'availabilityMTD', 'qualityMTD', 'oeeMTD', 'oeeYTD']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    logoSize() {
      return this.primaryLogo.size;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    showFooter() {
      return this.footer?.display;
    },
    siteId() {
      if (this.$route.query.site) {
        return parseInt(this.$route.query.site, 10);
      }
      return this.activeSite;
    },
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
    isFullscreen() {
      this.onResize();
    },
  },
  methods: {
    ...mapMutations('helper', ['setShowHomeButton']),
    ...mapActions('doverProductivityMetricsDashboard', ['getServerTime']),
    ...mapActions('user', ['getMe']),
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio;
        const width = height * this.ratio;
        this.width = width - 22;
        this.height = height - 20;
      } else {
        const width = winHeight * this.ratio;
        const height = width / this.ratio;
        this.width = width - (this.isTV || this.isFullscreen ? 10 : 90);
        this.height = height - (this.isTV || this.isFullscreen ? 80 : 70);
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },
  },
};
</script>
<style scoped lang="scss">
.rowheight {
  height: 33.3333333%;
}
.colheight {
  height: 33.33%;
}
.dashboard-body{
  background-color: #13253C;
  height: 100%;
  color: #fff;
  .dashboard-top{
    width: 100%;
    height: 30%;
    >div{
      background: #283B52;
      border-radius: 18px;
      overflow: hidden;
    }
    >div:nth-child(1){
      width: 33%;
    }
    >div:nth-child(2){
      width: 66.5%;
    }
  }
  .dashboard-bottom{
    width: 100%;
    height: 68%;
  }
}
</style>
