<template>
  <v-app v-if="!infinityLoading">
    <infinity-connection-status />
    <infinity-drawer
      :showDrawer="drawer"
      :items="items"
      :adminItems="adminItems"
      @set-drawer="setDrawer"
    />
    <infinity-header @toggle-drawer="toggleDrawer" />
    <infinity-insights />
    <v-main>
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </v-main>
    <infinity-footer :text="footer.text" v-if="showFooter" />
    <infinity-bottom v-if="$vuetify.breakpoint.smAndDown" />
  </v-app>
</template>

<script>
import {
  mapActions,
  mapGetters,
  mapState,
  mapMutations,
} from 'vuex';
import InfinityConnectionStatus from '@/components/core/InfinityConnectionStatus.vue';
import InfinityHeader from '@/components/core/InfinityHeader.vue';
import InfinityDrawer from '@/components/core/InfinityDrawer.vue';
import InfinityBottom from '@/components/core/InfinityBottom.vue';
import InfinityFooter from '@/components/core/InfinityFooter.vue';
import InfinityInsights from '@/components/insights/Insights.vue';

export default {
  name: 'InfinityHome',
  components: {
    InfinityConnectionStatus,
    InfinityHeader,
    InfinityDrawer,
    InfinityBottom,
    InfinityFooter,
    InfinityInsights,
  },
  async created() {
    // this.setInfinityLoading(true);
    this.context = await this.getMe();
    if (this.context) {
      await this.getMySolutions();
    } else {
      this.redirect(this.$route.fullPath);
    }
    // this.setInfinityLoading(false);
  },
  watch: {
    $route(val) {
      this.setExtendedHeader(false);
      this.redirect(val.fullPath);
    },
  },
  data() {
    return {
      drawer: null,
      context: null,
    };
  },
  computed: {
    ...mapState('helper', ['infinityLoading']),
    ...mapGetters('helper', ['footer']),
    ...mapGetters('user', [
      'modules',
    ]),
    items() {
      return this.modules && this.modules.items
        ? this.modules.items
        : [];
    },
    adminItems() {
      return this.modules && this.modules.adminItems
        ? this.modules.adminItems
        : [];
    },
    showFooter() {
      return this.footer?.display;
    },
  },
  methods: {
    ...mapMutations('helper', ['setExtendedHeader', 'setInfinityLoading']),
    ...mapMutations('customer', ['setContextDialog']),
    ...mapActions('user', ['getMe', 'getMySolutions']),
    ...mapActions('customer', ['getContextDetails']),
    redirect(path) {
      if (this.context) {
        if (path === '/') {
          const index = this.items.findIndex((elem) => elem.title);
          const { to } = this.items.find((item, i) => index === i);
          this.$router.push({ path: to });
        }
      } else {
        this.$router.replace({ name: 'customer' });
      }
    },
    setDrawer(val) {
      this.drawer = val;
    },
    toggleDrawer() {
      this.drawer = !this.drawer;
    },
  },
};
</script>
