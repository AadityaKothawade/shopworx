<template>
  <div :class="theme.isDark ? '' : 'grey lighten-5'">
    <portal to="dashboard-title">
      {{$t('title')}}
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
                <ProductionStatus :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <line-OEE :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <downtime :scale="scale" />
              </v-col>
            </v-row>
            <v-row
              no-gutters
              class="rowheight"
              style="margin: 0px -5px 0px; padding: 0px 0px 10px"
            >
              <v-col cols="4" style="padding: 0 5px;">
                <production-detail :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <line-summary :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding: 0 5px;">
                <downtime-summary :scale="scale" />
              </v-col>
            </v-row>
            <machine-details :scale="scale" />
          </v-col>
        </v-row>
        <!-- <v-row no-gutters style="height: 66.6666666%;">
          <v-col cols="12" style="height: 100%;">
            <v-row no-gutters style="height: 50%;">
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <ProductionStatus :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <line-OEE :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <downtime :scale="scale" />
              </v-col>
            </v-row>
            <v-row no-gutters style="height: 50%;">
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <production-detail :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <line-summary :scale="scale" />
              </v-col>
              <v-col cols="4" style="padding-bottom: 10px; padding-right: 10px;">
                <downtime-summary :scale="scale" />
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <v-row no-gutters style="height: 33.33333%;">
          <v-col style="padding-bottom: 10px; padding-right: 10px;">
            <machine-details :scale="scale" />
          </v-col>
        </v-row> -->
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
import ProductionStatus from '../components/widgets/ProductionStatus.vue';
import MachineDetails from '../components/widgets/MachineDetails.vue';
import Downtime from '../components/widgets/Downtime.vue';
import DowntimeSummary from '../components/widgets/DowntimeSummary.vue';
import LineOEE from '../components/widgets/LineOEE.vue';
import ProductionDetail from '../components/widgets/ProductionDetail.vue';
import LineSummary from '../components/widgets/LineSummary.vue';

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
    ProductionStatus,
    Downtime,
    MachineDetails,
    DowntimeSummary,
    LineOEE,
    ProductionDetail,
    LineSummary,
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
    ...mapState('assemblyDashboard', ['currentTime', 'currentShift']),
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
    ...mapActions('assemblyDashboard', ['getServerTime']),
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
