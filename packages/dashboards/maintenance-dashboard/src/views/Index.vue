<template>
  <div style="height: 100%">
    <shopfloor-loading v-if="loading" />
    <template v-else>
      <config-drawer />
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </template>
  </div>
</template>

<script>
import { mapMutations, mapState, mapActions } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';
import ShopfloorLoading from '../components/ShopfloorLoading.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    ShopfloorLoading,
  },
  async created() {
    this.setLoading(true);
    this.setShowHeaderButtons(true);
    const self = this;
    await this.getShifts();
    await this.getBusinessTime();
    await this.getReportData();
    this.timeInterval = setInterval(async () => {
      await self.getBusinessTime();
      await self.getReportData();
    }, 60000);
    this.setQueryParams();
    this.setLoading(false);
    const dark = localStorage.getItem('dark');
    this.$vuetify.theme.dark = (dark === 'true');
  },
  watch: {
    // eslint-disable-next-line
    '$route'() {
      this.setQueryParams();
    },
    selectedTheme(val) {
      this.$vuetify.theme.dark = (val === 'dark');
    },
  },
  computed: {
    ...mapState('maintenanceDashboard', [
      'loading',
      'selectedTheme',
      'machines',
      'currentDate',
      'currentShift',
      'currentHour',
      'currentTime',
      'themes',
    ]),
  },
  methods: {
    ...mapMutations('maintenanceDashboard', [
      'setLoading',
      'setSelectedTheme',
    ]),
    ...mapMutations('helper', [
      'setShowHeaderButtons',
    ]),
    ...mapActions('maintenanceDashboard', [
      'getBusinessTime',
      'getReportData',
      'getShifts',
    ]),
    setQueryParams() {
      const { query } = this.$route;
      let { theme } = query;
      const isValidTheme = theme && this.themes.includes(theme);
      if (!isValidTheme) {
        [theme] = this.themes;
      }
      theme = localStorage.getItem('dark') === 'true' ? 'dark' : 'light';
      const payload = {
        theme,
      };
      this.$router.replace({ query: payload }).catch(() => {});
      this.setSelectedTheme(theme);
    },
  },
};
</script>
