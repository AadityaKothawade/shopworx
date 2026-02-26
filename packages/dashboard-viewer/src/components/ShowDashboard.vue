<template>
  <v-app v-if="!dashboardLoading">
    <v-app-bar
      app
      flat
      style="z-index: 99"
      v-if="!isTV && !isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
      />
      <v-toolbar-title
        v-if="$vuetify.breakpoint.smAndUp"
        :class="
          $vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'
        "
      >
        {{ dashboardTitle ? dashboardTitle : 'Untitled' }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn
        class="text-none mr-2"
        color="primary"
        exact
        small
        :to="{
          name: 'machineStatusDashboard',
          query: siteId
        }"
        outlined
        v-if="showBackButton"
      >
        <v-icon left>mdi-arrow-left</v-icon>
        Back
      </v-btn>
      <v-btn
        small
        outlined
        color="primary"
        class="text-none mr-2"
        :to="{ name: 'editDashboard', params: { id: $route.params.id} }"
      >
        <v-icon left>mdi-pencil-outline</v-icon>
        Edit
      </v-btn>
      <send-to-tv v-if="!isMobile" />
      <v-btn
        small
        outlined
        color="primary"
        v-if="!isMobile"
        class="text-none mr-2"
        @click="previewDashboard"
      >
        <v-icon left>mdi-television</v-icon>
        Preview
      </v-btn>
      <v-btn
        small
        exact
        outlined
        color="primary"
        class="text-none mr-2"
        :to="{ name: 'home' }"
        v-if="showHomeButton"
      >
        <v-icon left>mdi-home-outline</v-icon>
        Home
      </v-btn>
    </v-app-bar>
    <v-main>
      <v-container
        fluid
        class="d-flex"
        v-resize="onResize"
        style="padding: 0px"
        id="dashboard-container"
        :class="theme.isDark ? '' : 'grey lighten-5'"
        :style="`${isMobile ? '' : `height: calc(100vh - ${isFullscreen ? 0 : 64}px`});`"
      >
        <dashboard-layout
          :scale="scale"
          :width="width"
          :height="height"
          :layout="layout"
          :widgets="widgets"
          :theme="theme"
        />
      </v-container>
    </v-main>
  </v-app>
  <dashboard-loading v-else/>
</template>

<script>
import {
  mapMutations,
  mapGetters,
  mapState,
  mapActions,
} from 'vuex';
import DashboardLayout from '@/components/custom-dashboard/DashboardLayout.vue';
import DashboardLoading from '@/components/DashboardLoading.vue';
import SendToTv from '@/components/SendToTv.vue';

export default {
  name: 'ShowDashboard',

  components: {
    SendToTv,
    DashboardLayout,
    DashboardLoading,
  },

  inject: ['theme'],

  data() {
    return {
      scale: 0,
      width: 100,
      height: 100,
      ratio: 16 / 9,
      layout: {
        cols: 12,
        rows: 16,
      },
      widgets: [],
      dashboardTitle: '',
      dashboardLoading: false,
    };
  },

  computed: {
    ...mapState('helper', ['isDark', 'isFullscreen', 'showHomeButton', 'showBackButton']),
    ...mapState('user', ['mySolutions', 'roles']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    logoSize() {
      return this.primaryLogo.size;
    },
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
    siteId() {
      if (this.$route.query.site) {
        return {
          site: parseInt(this.$route.query.site, 10),
        };
      }
      return '';
    },
  },
  async created() {
    this.dashboardLoading = true;
    if (!this.mySolutions.length) {
      await this.getMySolutions();
    }
    await this.getDashboardHandle();
    this.dashboardLoading = false;
  },

  watch: {
    isFullscreen() {
      this.onResize();
    },
  },

  methods: {
    ...mapMutations('helper', ['setIsFullscreen']),
    ...mapActions('dashboard', ['getDashboard']),
    ...mapActions('user', ['getMySolutions', 'getUserRoles']),

    async getDashboardHandle() {
      let details = [];

      this.mySolutions.forEach((sol) => {
        const found = sol.modules.find(({ moduleName }) => moduleName === 'dashboards');
        if (found) {
          details = found.details;
        }
      });

      const dash = details.find(
        ({ webAppDescription }) => this.toKebabCase(webAppDescription) === this.$route.params.id,
      );

      const response = await this.getDashboard(dash.id);

      if (response) {
        const dashboard = JSON.parse(response.defaultSchema);
        this.dashboardTitle = dashboard.title;
        this.widgets = dashboard.widgets;
      }
    },

    toKebabCase(str) {
      return str.split(/[_\s]/).join('-').toLowerCase();
    },

    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth;

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio - 45;
        const width = height * this.ratio;
        this.width = width;
        this.height = height;
      } else {
        const width = winHeight * this.ratio - (this.isFullscreen ? 0 : 150);
        const height = width / this.ratio;
        this.width = width;
        this.height = height;
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },

    previewDashboard() {
      const doc = window.document;
      const docEl = doc.querySelector('#dashboard-container');

      docEl.onfullscreenchange = (event) => {
        const e = event.target;
        this.setIsFullscreen(document.fullscreenElement === e);
      };

      const requestFullScreen = docEl.requestFullscreen
        || docEl.mozRequestFullScreen
        || docEl.webkitRequestFullScreen
        || docEl.msRequestFullscreen;
      const cancelFullScreen = doc.exitFullscreen
        || doc.mozCancelFullScreen
        || doc.webkitExitFullscreen
        || doc.msExitFullscreen;

      if (!doc.fullscreenElement
        && !doc.mozFullScreenElement
        && !doc.webkitFullscreenElement
        && !doc.msFullscreenElement) {
        requestFullScreen.call(docEl);
        this.setIsFullscreen(true);
      } else {
        cancelFullScreen.call(doc);
        this.setIsFullscreen(false);
      }
    },
  },
};
</script>
