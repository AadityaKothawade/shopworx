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
import { mapMutations, mapState } from 'vuex';
import ConfigDrawer from '../components/ConfigDrawer.vue';
import ShopfloorLoading from '../components/ShopfloorLoading.vue';

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    ShopfloorLoading,
  },
  async created() {
    this.setShowHeaderButtons(true);
    this.setQueryParams();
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
    setQueryParams() {
      const { query } = this.$route;
      let { theme } = query;
      const isValidTheme = theme && this.themes.includes(theme);
      if (!isValidTheme) {
        [theme] = this.themes;
      }
      const payload = {
        theme,
      };
      this.$router.replace({ query: payload }).catch(() => {});
      this.setSelectedTheme(theme);
    },
  },
};
</script>
