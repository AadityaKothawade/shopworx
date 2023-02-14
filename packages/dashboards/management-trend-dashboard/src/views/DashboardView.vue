<template>
  <div>
    <portal to="dashboard-title">
      M78 DEBONING TREND DASHBOARD
    </portal>
    <v-container
      fluid
      grid-list-lg
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      style="height: 100%;"
      :style="isFullscreen || isTV ? 'padding: 5px 0px' : 'padding: 0px'"
      v-resize="onResize"
    >
      <div
        :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`"
        v-if="selectedScreen.value === 'first'"
      >
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 10px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <ProductionTrend
              :scale="scale"
              trendType="week"
              title="Production Trend This Week"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <YieldTrend
              :scale="scale"
              trendType="week"
              title="Yield This Week"
            />
            <!-- <LineChart :scale="scale" title="Energy kWh / KG - Current Month" /> -->
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <CapacityUtilisationTrend
              :scale="scale"
              trendType="week"
              title="Capacity Utilisation This Week"
            />
            <!-- <LineChart :scale="scale" title="Energy kWh / KG" /> -->
          </v-col>
        </v-row>
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 10px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <ProductionTrend
              :scale="scale"
              trendType="month"
              title="Production Trend This Month"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <YieldTrend
              :scale="scale"
              trendType="month"
              title="Yield This Month"
            />
            <!-- <LineChart :scale="scale" title="Water Consumption - Current Month" /> -->
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <CapacityUtilisationTrend
              :scale="scale"
              trendType="month"
              title="Capacity Utilisation This Month"
            />
            <!-- <LineChart :scale="scale" title="Water Consumption (Kltr)" /> -->
          </v-col>
        </v-row>
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 0px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <ProductionTrend
              :scale="scale"
              trendType="year"
              title="Production Trend This Year"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <YieldTrend
              :scale="scale"
              trendType="year"
              title="Yield This Year"
            />
            <!-- <ProductionStatus :scale="scale" /> -->
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <CapacityUtilisationTrend
              :scale="scale"
              trendType="year"
              title="Capacity Utilisation This Year"
            />
            <!-- <OEE :scale="scale" /> -->
          </v-col>
        </v-row>
      </div>
      <div
        :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`"
        v-else
      >
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 10px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <OEE :scale="scale" />
            <!-- <ProductionTrend
              :scale="scale"
              trendType="week"
              title="Production Trend This Week"
            /> -->
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <Energy
              :scale="scale"
              chartType="column"
              trendType="month"
              title="Energy kWh / KG - Current Month"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <Energy
              :scale="scale"
              chartType="column"
              trendType="year"
              title="Energy kWh / KG"
            />
            <!-- <LineChart :scale="scale" title="Energy kWh / KG" /> -->
          </v-col>
        </v-row>
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 10px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <OEETrend
              :scale="scale"
              chartType="line"
              title="OEE Trend This Year"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <WaterConsumption
              :scale="scale"
              chartType="column"
              trendType="month"
              title="Water Consumption - Current Month"
            />
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
            <WaterConsumption
              :scale="scale"
              chartType="column"
              trendType="year"
              title="Water Consumption (KLtr)"
            />
          </v-col>
        </v-row>
        <v-row
          no-gutters
          class="rowheight"
          style="margin: 0px -5px 0px;"
        >
          <v-col cols="4" style="padding: 0 5px;">
            <EHSSummary></EHSSummary>
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
          </v-col>
          <v-col cols="4" style="padding: 0 5px;">
          </v-col>
        </v-row>
      </div>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="margin-top: 20px;"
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
        {{ now }}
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
// import ProductionStatus from '../components/widgets/ProductionStatus.vue';
import ProductionTrend from '../components/widgets/ProductionTrend.vue';
import CapacityUtilisationTrend from '../components/widgets/CapacityUtilisationTrend.vue';
import YieldTrend from '../components/widgets/YieldTrend.vue';
import OEE from '../components/widgets/OEE.vue';
import OEETrend from '../components/widgets/OEETrend.vue';
import Energy from '../components/widgets/Energy.vue';
import WaterConsumption from '../components/widgets/WaterConsumption.vue';
import EHSSummary from '../components/widgets/EHSSummary.vue';

export default {
  name: 'DashboardView',
  inject: ['theme'],
  data() {
    return {
      now: null,
      lastDate: [],
      sseClient: null,
      showBackButton: false,
      width: 100,
      height: 100,
      ratio: 16 / 9,
      month: [],
      week: [],
      scale: 1,
    };
  },
  components: {
    // ProductionStatus,
    ProductionTrend,
    CapacityUtilisationTrend,
    YieldTrend,
    OEE,
    OEETrend,
    Energy,
    WaterConsumption,
    EHSSummary,
  },
  async created() {
    await this.getServerTime();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  async mounted() {
    this.getMe();
    this.setLoading(true);
    this.onResize();
    this.setLoading(false);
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
    ...mapState('managementTrendDashboard', ['selectedScreen']),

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
    ...mapActions('managementTrendDashboard', ['setLoading', 'getSubstationAlerts', 'getServerTime']),
    ...mapActions('user', ['getMe']),
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio;
        const width = height * this.ratio;
        this.width = width - 5;
        this.height = height - 69;
      } else {
        const width = winHeight * this.ratio;
        const height = width / this.ratio;
        this.width = width - 5;
        this.height = height - (this.isTV || this.isFullscreen ? 100 : 94);
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },
    fetchData() {},
    fetchReports() {},
    dateFormat(days) {
      const date = new Date();
      date.setDate(date.getDate() - days);
      const day = new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date);
      const year = new Intl.DateTimeFormat('en', { year: 'numeric' }).format(date);
      const month = new Intl.DateTimeFormat('en', { month: '2-digit' }).format(date);

      return parseInt(`${year}${month}${day}`, 10);
    },
  },
};
</script>
<style scoped lang="scss">
.rowheight {
  height: 33.3333333%;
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
