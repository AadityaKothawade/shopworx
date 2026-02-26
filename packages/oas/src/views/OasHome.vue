<template>
  <v-app v-if="!oasLoading">
    <!-- <oas-connection-status /> -->
    <oas-drawer
      :showDrawer="drawer"
      :items="items"
      @set-drawer="setDrawer"
    />
    <oas-header @toggle-drawer="toggleDrawer" />
    <v-main>
      <v-fade-transition mode="out-in">
        <v-container fill-height v-if="!oasLoading && !isContextSet">
          <v-row
            align="center"
            justify="center"
            :no-gutters="$vuetify.breakpoint.smAndDown"
          >
            <v-col cols="5" align="center">
              <v-img
                :src="
                  require(`@shopworx/assets/illustrations/${notFoundIllustration}.svg`)
                "
                contain
              />
            </v-col>
            <v-col cols="6" md="4" align="center">
              <oas-set-context @onSuccess="redirect($route.fullPath)"/>
            </v-col>
          </v-row>
        </v-container>
        <router-view v-else/>
      </v-fade-transition>
    </v-main>
    <oas-footer />
  </v-app>
</template>

<script>
import {
  mapActions,
  mapGetters,
  mapState,
  mapMutations,
} from 'vuex';
import OasHeader from '@/components/core/OasHeader.vue';
import OasDrawer from '@/components/core/OasDrawer.vue';
import OasFooter from '@/components/core/OasFooter.vue';
import OasSetContext from '@/components/util/OasSetContext.vue';

export default {
  name: 'OasHome',
  components: {
    OasHeader,
    OasDrawer,
    OasFooter,
    OasSetContext,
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
        // this.$router.replace({ name: 'selection' });
        // this.redirect(this.$route.fullPath);
      }
      if (this.licensedAssets[0] === 10
      || this.licensedAssets[this.licensedAssets.indexOf(12)] === 12) {
        this.setAssetKey('linename');
        this.setContextDialog(true);
        this.setIsContextSet(false);
      } else if (this.licensedAssets[0] === 2
        || this.licensedAssets[0] === 3
        || this.licensedAssets[0] === 9
        || this.licensedAssets[this.licensedAssets.indexOf(11)] === 11) {
        this.setAssetKey('machinename');
        this.setContextDialog(true);
        this.setIsContextSet(false);
      } else {
        this.setAssetKey(null);
        this.setContextDialog(false);
        this.setIsContextSet(true);
      }
      if (localStorage.getItem(this.assetKey)) {
        this.setSelectedAsset(localStorage.getItem(this.assetKey));
        this.setSelectedSubAsset(localStorage.getItem('selectedSubAsset'));
        if (localStorage.getItem('selectedOperator') !== 'null'
          && typeof localStorage.getItem('selectedOperator') === 'string') {
          this.setSelectedOperator(JSON.parse(localStorage.getItem('selectedOperator')));
        } else {
          this.setSelectedOperator(localStorage.getItem('selectedOperator'));
        }
        this.setContextDialog(false);
        this.setIsContextSet(true);
        this.redirect(this.$route.fullPath);
      } else {
        this.redirect(this.$route.fullPath);
        // window.location.reload();
      }
      // else {
      //   this.redirect(this.$route.fullPath);
      //   // this.$router.replace({ name: 'selection' });
      // }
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
      selection: false,
    };
  },
  computed: {
    ...mapState('helper', ['oasLoading', 'isContextSet', 'assetKey']),
    ...mapState('user', ['me', 'mySolutions']),
    ...mapGetters('user', [
      'modules',
      'isAccountUpdated',
      'isPasswordUpdated',
      'isOnboardingComplete',
      'licensedAssets',
    ]),
    items() {
      return this.modules.items || [];
    },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapMutations('helper', [
      'setExtendedHeader',
      'setOasLoading',
      'setContextDialog',
      'setIsContextSet',
      'setSelectedAsset',
      'setSelectedSubAsset',
      'setSelectedOperator',
      'setAssetKey',
    ]),
    ...mapActions('user', ['getMe', 'getMySolutions']),
    redirect(path) {
      if (path === '/') {
        this.selection = true;
        const index = this.items.findIndex((elem) => elem.title);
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
