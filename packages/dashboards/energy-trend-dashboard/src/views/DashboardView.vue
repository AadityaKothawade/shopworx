<template>
  <div
    class="dashboard-view"
    :class="{ 'dashboard-view--preview': isPreview }"
    :style="dashboardViewStyle"
  >
    <portal to="dashboard-title">
      Energy Trend Dashboard
    </portal>
    <portal to="dashboard-footer" v-if="isPreview">
      <span v-if="showFooter" v-html="footer.text"></span>
    </portal>
    <div class="dashboard-view__content">
      <Dashboard />
    </div>
    <v-app-bar
      flat
      v-if="isPreview"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      class="dashboard-view__footer"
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
import Dashboard from '../components/Dashboard.vue';

export default {
  name: 'DashboardView',
  components: {
    Dashboard,
  },
  data() {
    return {
      availableHeight: null,
    };
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    isPreview() {
      return this.isTV || this.isFullscreen;
    },
    dashboardViewStyle() {
      if (this.isPreview || !this.availableHeight) return null;
      return { height: `${this.availableHeight}px` };
    },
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
  },
  mounted() {
    this.$nextTick(this.updateAvailableHeight);
    window.addEventListener('resize', this.updateAvailableHeight);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.updateAvailableHeight);
  },
  methods: {
    updateAvailableHeight() {
      if (this.isPreview) return;
      const { top } = this.$el.getBoundingClientRect();
      this.availableHeight = Math.max(window.innerHeight - top, 0);
    },
  },
};
</script>

<style scoped>
.dashboard-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.dashboard-view__footer {
  flex-shrink: 0;
}

.dashboard-view__content {
  flex: 1;
  min-height: 0;
}

.dashboard-view--preview {
  height: 100vh;
}

.dashboard-view--preview .dashboard-view__content {
  flex: 0 0 calc(100vh - 64px);
  height: calc(100vh - 64px);
}

.dashboard-view--preview .dashboard-view__footer {
  height: 64px;
}
</style>
