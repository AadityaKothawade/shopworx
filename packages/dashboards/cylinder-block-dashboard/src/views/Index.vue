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
import { mapActions, mapMutations, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';
import ShopfloorLoading from '../components/ShopfloorLoading.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    ShopfloorLoading,
  },
  data() {
    return {
      timeInterval: null,
      serverTime: null,
    };
  },
  async created() {
    this.setLoading(true);
    const self = this;
    try {
      // Fetch initial data
      await this.getShifts();
      await this.getBusinessTime();
      // Set up time interval
      this.serverTime = this.currentTime;
      this.timeInterval = setInterval(async () => {
        await self.getBusinessTime();
      }, 60000);
      // Handle URL parameters
      await this.setQueryParams();
      // Set theme
      const dark = localStorage.getItem('dark');
      this.$vuetify.theme.dark = (dark === 'true');
    } catch (error) {
      console.error('Error during initialization:', error);
    } finally {
      this.setLoading(false);
    }
  },
  beforeDestroy() {
    clearInterval(this.timeInterval);
  },
  watch: {
    selectedTheme(val) {
      this.$vuetify.theme.dark = (val === 'dark');
    },
  },
  computed: {
    ...mapState('cylinderblockdashboard', [
      'loading',
      'selectedTheme',
      'currentTime',
      'themes',
    ]),
  },
  methods: {
    ...mapMutations('cylinderblockdashboard', [
      'setLoading',
      'setSelectedTheme',
    ]),
    ...mapActions('cylinderblockdashboard', [
      'getBusinessTime',
      'getShifts',
      'getMachinesForSelectedLine',
      'initializeFromUrl',
    ]),
    async setQueryParams() {
      const { query } = this.$route;
      // Handle theme
      let { theme } = query;
      const isValidTheme = theme && this.themes.includes(theme);
      if (!isValidTheme) {
        theme = localStorage.getItem('dark') === 'true' ? 'dark' : 'light';
      }
      // Handle line and machines
      const { line, machines } = query;
      const payload = {
        theme,
        ...(line && { line }),
        ...(machines && { machines }),
      };
      // Update URL and theme
      this.$router.replace({ query: payload }).catch(() => {});
      this.setSelectedTheme(theme);
      // Initialize store with URL parameters
      await this.initializeFromUrl({ line, machines });
    },
  },
};
</script>
