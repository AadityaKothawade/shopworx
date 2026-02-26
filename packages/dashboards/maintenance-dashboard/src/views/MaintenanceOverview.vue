<template>
  <div>
    <portal to="dashboard-title">
      Maintenance dashboard
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
        {{ now }} | {{ currentShift }}
      </span>
    </portal>
    <v-container
      grid-list-lg
      fluid
      style="height: 100%"
      ref="container"
      class="py-0 wrap"
      v-resize="onResize"
    >
      <v-responsive>
        <v-row no-gutters class="pt-4" :style="`height:${cHeight * 0.26}px`">
          <v-col cols="4">
            <div class="cols-inner mr-1 ml-2">
              <left-top v-if="reportData1 && reportData2 && reportData5"/>
            </div>
          </v-col>
          <v-col cols="8">
            <div class="cols-inner mr-2 ml-2">
              <right-top v-if="reportData1"/>
            </div>
          </v-col>
        </v-row>
        <v-row no-gutters class="pb-4" :style="`height:${cHeight * 0.74}px`">
          <v-col cols="4">
            <div class="cols-inner mr-1 ml-2">
              <left-bottom v-if="reportData2"/>
            </div>
          </v-col>
          <v-col cols="8">
            <div class="cols-inner mr-2 ml-2">
              <right-middle v-if="reportData3 && reportData4"/>
            </div>
            <div class="cols-inner mt-1 mr-2 ml-2">
              <right-Bottom v-if="reportData6 && reportData7"/>
            </div>
          </v-col>
        </v-row>
      </v-responsive>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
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
        <portal-target name="dashboard-footer"></portal-target>
    </v-app-bar>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import LeftTop from '../components/LeftTop.vue';
import LeftBottom from '../components/LeftBottom.vue';
import RightTop from '../components/RightTop.vue';
import RightMiddle from '../components/RightMiddle.vue';
import RightBottom from '../components/RightBottom.vue';

export default {
  name: 'MaintenanceOverview',
  components: {
    LeftTop,
    LeftBottom,
    RightTop,
    RightMiddle,
    RightBottom,
  },
  inject: ['theme'],
  data() {
    return {
      window: 0,
      now: null,
      interval: null,
      cHeight: window.innerHeight,
      cWidth: window.innerWidth,
    };
  },
  mounted() {
    this.onResize();
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('maintenanceDashboard', [
      'currentShift',
      'selectedView',
      'machines',
      'currentTime',
      'reportData1',
      'reportData2',
      'reportData3',
      'reportData4',
      'reportData5',
      'reportData6',
      'reportData7',
    ]),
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
  },
  methods: {
    onResize() {
      if (this.isTV || this.isFullscreen) {
        this.cHeight = window.innerHeight - 104 + 48;
      } else if (this.$vuetify.breakpoint.xsOnly) {
        this.cHeight = window.innerHeight - 158;
      } else {
        this.cHeight = window.innerHeight - 104;
      }
      this.cWidth = window.innerWidth;
    },
    next() {
      if (this.window + 1 === this.totalScreens) {
        this.window = 0;
      } else {
        this.window += 1;
      }
    },
    prev() {
      if (this.window - 1 < 0) {
        this.window = this.totalScreens - 1;
      } else {
        this.window -= 1;
      }
    },
    toggle(val) {
      this.window = val - 1;
    },
  },
  created() {
    const self = this;
    this.interval = setInterval(() => {
      if (self.isFullscreen || self.isTV) {
        self.next();
      }
    }, 10000);
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
};
</script>

<style lang="scss">
.row{
  // height: 320px;
  .col{
    .cols-inner{
      background: #283B52;
      border-radius: 18px;
    }
  }
}
  .wrap{
    background-color: #13253C!important;
    color: #fff;
    padding-top: 40px;
    .width100 {
      width: 100%;
    };
    .height100 {
      width: 100%;
    };
    .running{
      background: #55D802;
    }
    .warn{
      background: rgb(255,192,0);
    }
    .alarm{
      background: #C02316;
    }
    .using{
      background: rgb(143,170,200);
    }
    .notusing{
      background: rgb(191,191,191);
    }
    ul,li,i{ list-style: none;font-style:normal }
    .sub-tittle{
      height: 40px;
      border-radius: 4px;
      font-size: 22px;
      line-height: 22px;
      background-color: #245692;
      margin-bottom: 0;
      position: relative;
      z-index: 10;
      padding-top: 10px;
    }
    .text-container{
      >span{
        font-size: 12px;
        line-height: 17px;
        opacity: 0.7;
        display: block;
      }
      >i{
        font-size: 15px;
        line-height: 20px;
        display: block;
      }
    }
  }
</style>
