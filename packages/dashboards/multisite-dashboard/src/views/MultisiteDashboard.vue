<template>
  <div style="height: 90%">
    <portal to="dashboard-title">
      Multisite Dashboard
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
        {{ now }}
      </span>
    </portal>
    <v-container
      fluid
      class="pa-0"
      style="height:100%"
      v-resize="onResize"
      :class="[ $vuetify.theme.dark ? '#121212' : 'white']"
    >
      <template v-if="loading">
        Loading...
      </template>
      <template v-else>
        <div :style="`height: ${cHeight}px`">
          <l-map :zoom="zoom" :center="center" style="z-index: 0;">
            <l-tile-layer :url="url" :attribution="attribution"></l-tile-layer>
            <marker-position v-for="(position, i) in sites" :mark="position" :key="i"/>
          </l-map>
        </div>
      </template>
    </v-container>
    <v-app-bar
      flat
      style="margin-top: 12px;"
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        contain
        :alt="altText"
        :height="logoSize"
        :src="`/assets/logo/${logoName}.png`"
      />
      <v-toolbar-title
        :class="$vuetify.breakpoint.mdAndUp
          ? 'headline font-weight-medium ml-4'
          : 'title pl-0'"
      >
        <portal-target name="dashboard-title"></portal-target>
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <portal-target name="dashboard-footer"></portal-target>
    </v-app-bar>
  </div>
</template>

<script>
/* eslint-disable */
import { mapState, mapGetters, mapActions, mapMutations } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import MarkerPosition from '../components/MarkerPosition.vue';
import { LMap, LTileLayer } from 'vue2-leaflet';
import 'leaflet/dist/leaflet.css';

export default {
  name: 'MultisiteDashboard',
  components: {
    LMap,
    LTileLayer,
    MarkerPosition,
  },
  inject: ['theme'],
  data() {
    return {
      zoom: 4,
      now: null,
      loading: false,
      cHeight: window.innerHeight,
      center: [22.512557, 79.49707],
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
      intervalTime: null,
    };
  },
  async created() {
    await this.getServerTime();
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  mounted() {
    this.setShowHomeButton(true);
    if (!this.me) {
      this.getMe();
    }
    this.intervalTime = setInterval(() => {
      this.getServerTime();
    }, 60000);
  },
  computed: {
    ...mapState('helper', ['isFullscreen']),
    ...mapState('multisiteDashboard', ['currentTime']),
    ...mapState('user', ['me']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    logoSize() {
      return this.primaryLogo.size;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    sites() {
      if (this.me.site.length && this.me) {
        const sites = this.me.site.map((s) => {
          const { lat, lang } = JSON.parse(s.siteIconUrl);
          return {
            ...s,
            lat,
            lang,
          }
        });
        return sites;
      }
      return [];
    }
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
  },
  methods: {
    ...mapActions('user', ['getMe']),
    ...mapMutations('helper', ['setShowHomeButton']),
    ...mapActions('multisiteDashboard', ['getServerTime']),
    getMydetails() {
      this.getMe();
    },
    onResize() {
      this.cHeight = window.innerHeight - 64;
    },
  },
};
</script>
