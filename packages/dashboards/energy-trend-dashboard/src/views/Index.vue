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
  mapGetters,
  mapMutations,
  mapState,
} from 'vuex';

export default {
  name: 'Index',
  computed: {
    ...mapState('helper', ['configDrawer', 'isFullscreen']),
    ...mapGetters('helper', ['isTV']),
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
        return this.$vuetify.theme.dark ? 'dark' : 'light';
      },
      set(theme) {
        const isDark = theme === 'dark';
        this.setIsDark(isDark);
        this.$vuetify.theme.dark = isDark;
        document.documentElement.setAttribute('data-theme', theme);
      },
    },
  },
  mounted() {
    this.$nextTick(() => this.setConfigDrawer(false));
  },
  watch: {
    '$vuetify.theme.dark': {
      immediate: true,
      handler(isDark) {
        document.documentElement.setAttribute(
          'data-theme',
          isDark ? 'dark' : 'light',
        );
      },
    },
  },
  methods: {
    ...mapMutations('helper', [
      'setConfigDrawer',
      'setIsDark',
      'toggleConfigDrawer',
    ]),
  },
};
</script>

<style scoped>
.energy-trend-dashboard {
  color: var(--text-primary);
  height: 100%;
  overflow: hidden;
}
</style>
