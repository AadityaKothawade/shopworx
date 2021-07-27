<template>
  <v-app v-if="!oasLoading">
    <oas-connection-status />
    <oas-drawer
      :showDrawer="drawer"
      :items="items"
      @set-drawer="setDrawer"
    />
    <oas-header @toggle-drawer="toggleDrawer" />
    <oas-insights />
    <v-main>
      <v-fade-transition mode="out-in">
        <router-view />
      </v-fade-transition>
    </v-main>
    <oas-bottom v-if="$vuetify.breakpoint.smAndDown" />
  </v-app>
</template>

<script>
import {
  mapActions,
  mapGetters,
  mapState,
  mapMutations,
} from 'vuex';
import OasConnectionStatus from '@/components/core/OasConnectionStatus.vue';
import OasHeader from '@/components/core/OasHeader.vue';
import OasDrawer from '@/components/core/OasDrawer.vue';
import OasBottom from '@/components/core/OasBottom.vue';
import OasInsights from '@/components/insights/Insights.vue';

export default {
  name: 'OasHome',
  components: {
    OasConnectionStatus,
    OasHeader,
    OasDrawer,
    OasBottom,
    OasInsights,
  },
  async created() {
    this.setOasLoading(true);
    if (!this.me) {
      await this.getMe();
    }
    if (this.me) {
      if (!this.isAccountUpdated) {
        this.$router.replace({ name: 'welcome' });
      } else if (!this.isPasswordUpdated) {
        this.$router.replace({ name: 'register' });
      } else if (!this.isOnboardingComplete) {
        this.$router.replace({ name: 'setup' });
      } else if (this.mySolutions && !this.mySolutions.length) {
        await this.getMySolutions();
        this.redirect(this.$route.fullPath);
      } else {
        this.redirect(this.$route.fullPath);
      }
    }
    this.setOasLoading(false);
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
    };
  },
  computed: {
    ...mapState('helper', ['oasLoading']),
    ...mapState('user', ['me', 'mySolutions']),
    ...mapGetters('user', [
      'oasApps',
      'isAccountUpdated',
      'isPasswordUpdated',
      'isOnboardingComplete',
    ]),
    items() {
      return this.oasApps || [];
    },
  },
  methods: {
    ...mapMutations('helper', ['setExtendedHeader', 'setOasLoading']),
    ...mapActions('user', ['getMe', 'getMySolutions']),
    redirect(path) {
      if (path === '/') {
        const index = this.items.findIndex((elem) => elem.title);
        console.log(this.items);
        const { to } = this.items.find((item, i) => index === i);
        this.$router.push({ path: to });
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
