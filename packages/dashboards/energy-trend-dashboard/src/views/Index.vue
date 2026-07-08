<template>
  <div class="energy-trend-dashboard">
    <v-navigation-drawer
      app
      right
      width="290"
      v-if="!isTV && !isFullscreen"
      v-model="drawerInput"
    >
      <v-toolbar flat>
        <v-toolbar-title>
          Configure
        </v-toolbar-title>
        <v-spacer></v-spacer>
        <v-btn icon @click="toggleConfigDrawer">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <perfect-scrollbar style="height: calc(100% - 64px)">
        <v-card flat class="transparent">
          <v-card-text>
            <div>
              <div class="subtitle-2 font-weight-medium text-uppercase mb-3">
                Theme
              </div>
              <v-radio-group v-model="themeInput" class="mt-0">
                <v-radio label="Light" value="light"></v-radio>
                <v-radio label="Dark" value="dark"></v-radio>
              </v-radio-group>
            </div>
          </v-card-text>
        </v-card>
      </perfect-scrollbar>
    </v-navigation-drawer>
    <router-view />
  </div>
</template>

<script>
import {
  mapActions,
  mapGetters,
  mapMutations,
  mapState,
} from 'vuex';

export default {
  name: 'Index',
  computed: {
    ...mapState('helper', ['configDrawer', 'isFullscreen']),
    ...mapGetters('helper', ['isTV']),
    ...mapGetters('energyTrendDashboard/theme', ['currentTheme']),
    drawerInput: {
      get() {
        return this.configDrawer;
      },
      set(val) {
        this.setConfigDrawer(val);
      },
    },
    themeInput: {
      get() {
        return this.currentTheme;
      },
      set(theme) {
        const isDark = theme === 'dark';
        this.$vuetify.theme.dark = isDark;
        this.setTheme(isDark);
      },
    },
  },
  created() {
    this.$store.dispatch('energyTrendDashboard/theme/initializeTheme');
    const isDark = this.$store.getters['energyTrendDashboard/theme/isDarkMode'];
    this.$vuetify.theme.dark = isDark;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  },
  mounted() {
    this.$nextTick(() => this.setConfigDrawer(false));
  },
  methods: {
    ...mapActions('energyTrendDashboard/theme', ['setTheme']),
    ...mapMutations('helper', ['setConfigDrawer', 'toggleConfigDrawer']),
  },
};
</script>

<style scoped>
.energy-trend-dashboard {
  color: var(--text-primary);
  font-family: Avenir, Helvetica, Arial, sans-serif;
  height: 100%;
  overflow: hidden;
}
</style>
