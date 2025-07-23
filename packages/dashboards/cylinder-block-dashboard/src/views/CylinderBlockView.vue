<template>
  <div style="height: calc(100% - 64px);">
    <portal to="dashboard-title">
      {{ dashboardTitle }}
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
        {{ now }} | {{ currentShift }}
      </span>
    </portal>
    <v-container grid-list-lg fluid style="height: 100%" ref="container"
     :class="theme.isDark ? '' : 'grey lighten-5'"
      class="py-0" v-resize="onResize">
      <summary-layout v-if="!isTV && !isFullscreen" />
      <summary-layout v-if="isTV || isFullscreen" />
      <v-footer padless fixed v-if="!isTV && !isFullscreen">
        <v-col cols="4" class="text-left py-1">
        </v-col>
        <v-col cols="4" class="text-right py-1">
          <span v-if="showFooter" v-html="footer.text"></span>
        </v-col>
      </v-footer>
    </v-container>
    <v-app-bar flat v-if="isTV || isFullscreen"
    :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'">
      <img :src="`/assets/logo/${logoName}.png`" contain :alt="altText" :height="logoSize" />
      <v-spacer></v-spacer>
      <v-toolbar-title :class="$vuetify.breakpoint.mdAndUp
        ? 'headline font-weight-medium ml-4'
        : 'title pl-0'">
        <portal-target name="dashboard-title"></portal-target>
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-chip style="font-size:20px; color:black"
      class="px-10 ml-2 py-6" color="warning" variant="flat">
        <span class="blink">Under Validation</span>
      </v-chip>
      <v-spacer></v-spacer>
      <portal-target name="dashboard-footer"></portal-target>
    </v-app-bar>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import SummaryLayout from '../components/SummaryLayout.vue';

export default {
  name: 'ShopfloorView',
  components: {
    SummaryLayout,
  },
  inject: ['theme'],
  data() {
    return {
      now: null,
      interval: null,
      cHeight: window.innerHeight,
      cWidth: window.innerWidth,
    };
  },
  mounted() {
    this.onResize();
  },
  computed: {
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('cylinderblockdashboard', [
      'currentShift',
      'currentTime',
      'title',
      'selectedCell',
      'selectedView',
    ]),
    dashboardTitle() {
      const label = this.selectedView && this.selectedView === 'shift'
        ? 'Cumulative Part Count Dashboard' : 'JPH Dashboard';
      return this.selectedCell ? `${this.selectedCell} - ${label}` : 'Production Dashboard';
    },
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
    showFooter() {
      return this.footer?.display;
    },
  },
  methods: {
    onResize() {
      if (this.isTV || this.isFullscreen) {
        this.cHeight = window.innerHeight - 168;
      } else if (this.$vuetify.breakpoint.xsOnly) {
        this.cHeight = window.innerHeight - 158;
      } else {
        this.cHeight = window.innerHeight - 168 - 36;
      }
    },
  },
  created() {
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'dd-MM-yyyy HH:mm');
    }
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'dd-MM-yyyy HH:mm');
    },
  },
};
</script>

<style>
@keyframes blink {
  50% {
    opacity: 0.0;
  }
}

.blink {
  animation: blink 1s step-start 0s infinite;
}
</style>
