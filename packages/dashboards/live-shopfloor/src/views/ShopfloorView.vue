<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(`shopfloorDashboard.title${selectedView}`) }}
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
        {{ now }} | {{ currentShift }}
      </span>
    </portal>
    <v-container
      grid-list-lg
      fluid
      style="height: 100%"
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      class="py-0"
      v-resize="onResize"
    >
      <summary-layout v-if="!isTV && !isFullscreen" />
      <v-responsive :max-height="cHeight" :min-height="cHeight">
        <v-window
          v-model="window"
          v-if="screens"
          style="height: 100%; padding-top: 4px;"
        >
          <v-window-item
            v-for="(screenData, screen) in screens"
            :key="screen"
            style="height: 100%"
          >
            <v-row class="ma-0" style="height: 100%; width: 100%;">
              <v-col
                v-for="(machine, n) in screenData.machines"
                :key="n"
                :cols="12 / screenData.cols"
                class="pa-2"
                :style="`height: ${100 / screenData.rows}%;`"
              >
                <detailed-view
                  :machine="machine"
                  :devices="devices"
                  :machineStatus="machineStatus"
                  :dense="isTV || isFullscreen"
                />
              </v-col>
            </v-row>
          </v-window-item>
        </v-window>
        <perfect-scrollbar v-else>
          <v-expansion-panels
            class="mt-2"
            style="max-height: calc(100vh - 158px)"
          >
            <compact-view
              :machine="machine"
              :devices="devices"
              :machineStatus="machineStatus"
              v-for="(machine, i) in filteredMachines"
              :key="i" />
          </v-expansion-panels>
        </perfect-scrollbar>
      </v-responsive>
      <summary-layout v-if="isTV || isFullscreen" />
      <v-footer padless fixed v-if="!isTV && !isFullscreen">
        <v-col cols="4" class="text-left py-1">
        </v-col>
        <v-col
          class="text-center py-1"
          cols="4"
        >
          <div v-if="screens">
            <v-btn icon small class="d-inline-block mr-4" @click="prev">
              <v-icon>mdi-chevron-left</v-icon>
            </v-btn>
            <v-item-group
              v-model="window"
              class="text-center d-inline-block"
              mandatory
              v-if="$vuetify.breakpoint.smAndUp"
            >
              <v-item
                v-for="n in totalScreens"
                :key="`btn-${n}`"
                #default="{ active }"
              >
                <v-btn :input-value="active" icon small @click="toggle(n)">
                  <v-icon small>mdi-record</v-icon>
                </v-btn>
              </v-item>
            </v-item-group>
            <v-btn icon small class="d-inline-block ml-4" @click="next">
              <v-icon>mdi-chevron-right</v-icon>
            </v-btn>
          </div>
        </v-col>
        <v-col cols="4" class="text-right py-1">
          <span v-if="showFooter" v-html="footer.text"></span>
        </v-col>
      </v-footer>
    </v-container>
    <v-app-bar
      flat
      v-if="isTV || isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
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
import { mapMutations, mapGetters, mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';
import SummaryLayout from '../components/SummaryLayout.vue';
import CompactView from '../components/asset-card/CompactView.vue';
import DetailedView from '../components/asset-card/DetailedView.vue';

export default {
  name: 'ShopfloorView',
  components: {
    SummaryLayout,
    CompactView,
    DetailedView,
  },
  inject: ['theme'],
  data() {
    return {
      window: 0,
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
    ...mapGetters('shopfloor', ['screens', 'filteredMachines']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('shopfloor', [
      'currentShift',
      'selectedView',
      'currentTime',
      'devices',
      'machineStatus',
    ]),
    totalScreens() {
      return this.screens ? Object.keys(this.screens).length : 0;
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
    ...mapMutations('shopfloor', ['setRows', 'setCols']),
    onResize() {
      this.cWidth = window.innerWidth;

      if (this.isTV || this.isFullscreen) {
        // ==============================================================
        // PREVIEW MODE LOGIC
        // ==============================================================
        // Offset increased to 210 to completely clear the bottom summary widget
        this.cHeight = window.innerHeight - 150;
        this.setRows(2);
        this.setCols(4);
      } else {
        // ==============================================================
        // NORMAL MODE LOGIC (100% Exact match to original)
        // ==============================================================
        if (this.$vuetify.breakpoint.xsOnly) {
          this.cHeight = window.innerHeight - 158;
        } else {
          this.cHeight = window.innerHeight - 168 - 36;
        }
        const rows = Math.floor(this.cHeight / (274 + 14));
        this.setRows(rows > 0 ? rows : 1);
        const cols = Math.floor(this.cWidth / (510 + 14));
        this.setCols(cols > 0 ? cols : 1);
      }
    },
    next() {
      if (this.window + 1 === this.totalScreens) {
        this.window = 0;
      } else {
        this.window += 1;
      }
    },
    prev() {
      if (this.window - 1 < 0) {
        this.window = this.totalScreens - 1;
      } else {
        this.window -= 1;
      }
    },
    toggle(val) {
      this.window = val - 1;
    },
  },
  created() {
    const self = this;
    this.interval = setInterval(() => {
      if (self.isFullscreen || self.isTV) {
        self.next();
      }
    }, 10000);
    if (this.currentTime) {
      this.now = formatDate(this.currentTime, 'HH:mm');
    }
  },
  watch: {
    currentTime(val) {
      this.now = formatDate(val, 'HH:mm');
    },
    isFullscreen() {
      this.$nextTick(() => { this.onResize(); });
    },
    isTV() {
      this.$nextTick(() => { this.onResize(); });
    },
  },
  beforeDestroy() {
    clearInterval(this.interval);
  },
};
</script>
