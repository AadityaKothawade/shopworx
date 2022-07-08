<template>
  <div style="height: 100%">
    <camso-dashboard-loading v-if="loading"/>
    <template v-else>
      <config-drawer />
      <v-fade-transition mode="out-in">
        <router-view ref="view" v-if="!fetching" />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapMutations, mapActions, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';
import CamsoDashboardLoading from '../components/CamsoDashboardLoading.vue';

// const SSE_CHANNELS = {
//   hour: 'hourly',
//   shift: 'shift',
// };

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    CamsoDashboardLoading,
  },
  data() {
    return {
      loading: false,
      fetching: false,
      submitted: false,
    };
  },
  async created() {
    this.fetching = true;
    await this.fetchLines();
    const line = localStorage.getItem('curingLine');
    if (line && this.lines.includes(line)) {
      this.setLine(this.lines[0]);
    }
    this.fetching = false;
  },
  watch: {
    line() {
      localStorage.setItem('curingLine', this.line);
    },
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.CamsoDashboardLoading, JSON.stringify(val));
        const { query } = this.$route;
        const payload = {
          ...query,
          config: JSON.stringify(val),
        };
        this.$router.replace({ query: payload }).catch(() => {});
      },
    },
    // eslint-disable-next-line
    '$route'() {
      this.setQueryParams();
    },
    selectedTheme(val) {
      this.$vuetify.theme.dark = (val === 'dark');
    },
  },
  computed: {
    ...mapState('webApp', ['config', 'storageLocation']),
    ...mapState('camsoDashboard', [
      'line',
      'lines',
      'selectedTheme',
      'machines',
      'themes',
    ]),
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapMutations('camsoDashboard', [
      'setLine',
      'setLoading',
      'setSelectedTheme',
    ]),
    ...mapMutations('helper', [
      'setShowHeaderButtons',
    ]),
    ...mapActions('camsoDashboard', ['fetchLines', 'fetchCuringPlans']),
    setQueryParams() {
      const { query } = this.$route;
      let { theme, config } = query;
      const isValidTheme = theme && this.themes.includes(theme);
      if (!isValidTheme) {
        [theme] = this.themes;
      }
      if (!config) {
        config = JSON.stringify(this.config);
      }
      const payload = {
        ...query,
        config,
        theme,
      };
      this.$router.replace({ query: payload }).catch(() => {});
      this.setConfig(JSON.parse(config));
      this.setSelectedTheme(theme);
      if (theme === 'dark') {
        console.log('inside localstorage ', theme);
        localStorage.setItem('dark', true);
      }
      console.log(theme, 'ffff');
    },
  },
};
</script>
