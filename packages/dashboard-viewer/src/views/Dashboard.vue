<template>
  <v-app id="dashboard-container">
    <dashboard-connection-status />
    <v-app-bar
      app
      flat
      v-if="!isTV && !isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="z-index: 99"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
      />
      <v-toolbar-title
        v-if="$vuetify.breakpoint.smAndUp"
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <portal-target name="dashboard-actions" />
      <template v-if="showHeaderButtons">
        <send-to-tv v-if="!isMobile" />
        <v-btn
          class="text-none mr-2"
          color="primary"
          outlined
          small
          v-if="!isMobile"
          @click="previewDashboard"
        >
          <v-icon left>mdi-television</v-icon>
          Preview
        </v-btn>
      </template>
      <v-btn
        class="text-none mr-2"
        color="primary"
        outlined
        small
        @click="toggleConfigDrawer"
      >
        <v-icon left>mdi-cog-outline</v-icon>
        Configure
      </v-btn>
      <v-btn
        class="text-none mr-2"
        color="primary"
        exact
        small
        :to="{ name: 'home' }"
        outlined
      >
        <v-icon left>mdi-home-outline</v-icon>
        Home
      </v-btn>
    </v-app-bar>
    <v-main :style="isTV || isFullscreen ? 'height: calc(100% - 124px)' : ''">
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </v-main>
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
    <dashboard-footer :text="footer.text" v-if="showFooter" />
  </v-app>
</template>

<script>
import { mapGetters, mapMutations, mapState } from 'vuex';
import SendToTv from '../components/SendToTv.vue';
import DashboardConnectionStatus from '../components/DashboardConnectionStatus.vue';
import DashboardFooter from '../components/DashboardFooter.vue';

export default {
  name: 'Dashboard',
  components: {
    SendToTv,
    DashboardConnectionStatus,
    DashboardFooter,
  },
  computed: {
    ...mapState('helper', ['isFullscreen', 'showHeaderButtons']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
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
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },
  methods: {
    ...mapMutations('helper', ['toggleConfigDrawer', 'setIsFullscreen']),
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
