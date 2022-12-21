<template>
  <div style="height: 100%">
    <carcass-weight-variation-dashboard-loading v-if="loading"/>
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
import CarcassWeightVariationDashboardLoading from '../components/CarcassWeightVariationDashboardLoading.vue';

// const SSE_CHANNELS = {
//   hour: 'hourly',
//   shift: 'shift',
// };

export default {
  name: 'Index',
  components: {
    ConfigDrawer,
    CarcassWeightVariationDashboardLoading,
  },
  data() {
    return {
      fetching: false,
      submitted: false,
    };
  },
  async created() {
    await this.fetchShifts();
    this.fetching = true;
    this.setLoading(true);
    await this.fetchCells();
    await this.fetchPart();
    await this.fetchCarcassPlans();
    const cell = localStorage.getItem('carcassCell');
    if (cell && this.cells.includes(cell)) {
      this.setCell(this.cells[0]);
    }
    const part = localStorage.getItem('carcassPartNumber');
    if (part && this.parts.includes(part)) {
      // this.setPart(this.parts[0]);
    }
    this.setQueryParams();
    this.fetching = false;
    this.setLoading(false);
  },
  watch: {
    cell() {
      localStorage.setItem('carcassCell', this.cell);
    },
    part() {
      localStorage.setItem('carcassPartNumber', this.part);
    },
    config: {
      deep: true,
      handler(val) {
        localStorage.setItem(this.storageLocation.CarcassWeightVariationDashboardLoading,
          JSON.stringify(val));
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
    ...mapState('carcassWeightVariationDashboard', [
      'loading',
      'cell',
      'cells',
      'part',
      'parts',
      'selectedTheme',
      'machines',
      'themes',
      'lastRefreshedAt',
      'carcassPlans',
    ]),
  },
  methods: {
    ...mapMutations('webApp', ['setConfig', 'resetConfig']),
    ...mapMutations('carcassWeightVariationDashboard', [
      'setCell',
      'setPart',
      'setLoading',
      'setSelectedTheme',
      'setcarcassPlans',
      'setLastRefreshedAt',
    ]),
    ...mapMutations('helper', [
      'setShowHeaderButtons',
    ]),
    ...mapActions('carcassWeightVariationDashboard', ['fetchCells', 'fetchPart', 'fetchCarcassPlans', 'fetchShifts']),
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
    },
  },
};
</script>
