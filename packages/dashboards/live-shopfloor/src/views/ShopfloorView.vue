<template>
  <div>
    <portal to="dashboard-title">
      {{ $t(shopfloorTitleKey) }}
    </portal>
    <portal to="dashboard-footer">
      <span class="headline font-weight-medium">
       {{ selectedCellKey}} | {{ now }} | {{ currentShift }}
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
          style="height: 100%; margin-top: 1%;"
        >
          <v-window-item
            v-for="(screenData, screen) in screens"
            :key="screen"
            style="height: 100%; width: 100%;"
          >
            <div
              v-if="isPreviewLayout"
              class="shopfloor-preview-grid"
              :style="previewGridStyle(screenData)"
            >
              <div
                v-for="(machine, n) in screenData.machines"
                :key="n"
                class="shopfloor-preview-grid__item"
                :style="previewCardStyle"
              >
                <div
                  class="shopfloor-preview-grid__scale"
                  :style="previewScaleStyle"
                >
                  <detailed-view
                    :machine="machine"
                    :devices="devices"
                    :machineStatus="machineStatus"
                  />
                </div>
              </div>
            </div>
            <div v-else :style="{
              display: 'grid',
              gridTemplateColumns: `repeat(${screenData.cols}, minmax(0, 1fr))`,
              gridAutoRows: '274px',
              gap: '12px',
              padding: '4px',
              boxSizing: 'border-box',
              width: '100%',
              alignContent: 'start'
            }">
              <div
                v-for="(machine, n) in screenData.machines"
                :key="n"
                style="min-width: 0; min-height: 0; height: 100%;"
              >
                <detailed-view
                  :machine="machine"
                  :devices="devices"
                  :machineStatus="machineStatus"
                />
              </div>
            </div>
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
            <v-btn
              icon
              small
              class="d-inline-block mr-4"
              @click="prev"
            >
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
                <v-btn
                  :input-value="active"
                  icon
                  small
                  @click="toggle(n)"
                >
                  <v-icon small>mdi-record</v-icon>
                </v-btn>
              </v-item>
            </v-item-group>
            <v-btn
              icon
              small
              class="d-inline-block ml-4"
              @click="next"
            >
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
      displayScale: window.devicePixelRatio || 1,
      previewCardWidth: 510,
      previewScale: 1,
    };
  },
  mounted() {
    this.onResize();
    window.addEventListener('orientationchange', this.onResize);
    document.addEventListener('fullscreenchange', this.onResize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', this.onResize);
    }
  },
  computed: {
    ...mapGetters('shopfloor', ['screens', 'filteredMachines']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV', 'footer']),
    ...mapState('helper', ['isFullscreen']),
    ...mapState('shopfloor', [
      'currentShift',
      'selectedView',
      'selectedCell',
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
    shopfloorTitleKey() {
      return `shopfloorDashboard.title${this.selectedView || 'shift'}`;
    },
    selectedCellKey() {
      return `${this.selectedCell || 'Selected All'}`;
    },
    isPreviewLayout() {
      return this.isTV || this.isFullscreen;
    },
    previewBaseWidth() {
      return 510;
    },
    previewBaseHeight() {
      return 274;
    },
    previewGap() {
      return 12;
    },
    previewPaddingX() {
      return 24;
    },
    previewPaddingY() {
      return 12;
    },
    previewBottomClearance() {
      return 48;
    },
    previewMinimumScale() {
      return 0.68;
    },
    previewMaxCols() {
      return 3;
    },
    previewMaxRows() {
      return 3;
    },
    normalMaxCols() {
      return 2;
    },
    normalMaxRows() {
      return 1;
    },
    previewCardStyle() {
      return {
        position: 'relative',
        width: `${this.previewCardWidth}px`,
        height: `${this.previewBaseHeight * this.previewScale}px`,
        overflow: 'hidden',
      };
    },
    previewScaleStyle() {
      const scaledWidth = this.previewCardWidth / this.previewScale;
      return {
        position: 'absolute',
        top: '0',
        left: '0',
        width: `${scaledWidth}px`,
        height: `${this.previewBaseHeight}px`,
        transform: `scale(${this.previewScale})`,
        transformOrigin: 'top left',
      };
    },
  },
  methods: {
    ...mapMutations('shopfloor', ['setRows', 'setCols']),
    onResize() {
      const viewport = this.getViewportMetrics();
      this.displayScale = viewport.scale;

      if (this.isPreviewLayout) {
        this.cHeight = viewport.height - 168;
      } else if (this.$vuetify.breakpoint.xsOnly) {
        this.cHeight = viewport.height - 158;
      } else {
        this.cHeight = viewport.height - 168 - 36;
      }
      this.cWidth = viewport.width;

      let rows = Math.floor(this.cHeight / (274 + 14));
      let cols = Math.floor(this.cWidth / (510 + 14));

      if (this.isPreviewLayout) {
        const previewMetrics = this.getPreviewMetrics();
        rows = previewMetrics.rows;
        cols = previewMetrics.cols;
        this.previewCardWidth = previewMetrics.cardWidth;
        this.previewScale = previewMetrics.scale;
      } else {
        rows = Math.min(rows, this.normalMaxRows);
        cols = Math.min(cols, this.normalMaxCols);
        this.previewCardWidth = this.previewBaseWidth;
        this.previewScale = 1;
      }

      this.setRows(rows);
      this.setCols(cols);

      if (this.window >= this.totalScreens) {
        this.window = 0;
      }
    },
    getViewportMetrics() {
      const viewport = window.visualViewport;
      return {
        width: viewport && viewport.width ? viewport.width : window.innerWidth,
        height: viewport && viewport.height ? viewport.height : window.innerHeight,
        scale: window.devicePixelRatio || 1,
      };
    },
    getPreviewMetrics() {
      const availableWidth = Math.max(this.cWidth - this.previewPaddingX, 0);
      const availableHeight = Math.max(this.cHeight - this.previewPaddingY, 0);
      const scaleHeight = Math.max(availableHeight - this.previewBottomClearance, 0);
      const readableWidth = this.previewBaseWidth * this.previewMinimumScale;
      const readableHeight = this.previewBaseHeight * this.previewMinimumScale;
      const dynamicCols = Math.max(
        Math.floor((availableWidth + this.previewGap) / (readableWidth + this.previewGap)),
        1,
      );
      const dynamicRows = Math.max(
        Math.floor((availableHeight + this.previewGap) / (readableHeight + this.previewGap)),
        1,
      );
      const cols = Math.min(dynamicCols, this.previewMaxCols);
      const rows = Math.min(dynamicRows, this.previewMaxRows);
      const cellWidth = (availableWidth - (this.previewGap * (cols - 1))) / cols;
      const cellHeight = (scaleHeight - (this.previewGap * (rows - 1))) / rows;
      const scale = Math.min(
        cellHeight / this.previewBaseHeight,
        1,
      );

      return {
        rows,
        cols,
        cardWidth: cellWidth,
        scale,
      };
    },
    previewGridStyle(screenData) {
      const cols = screenData && screenData.cols ? screenData.cols : 1;
      const rows = screenData && screenData.rows ? screenData.rows : 1;
      const cardHeight = this.previewBaseHeight * this.previewScale;
      return {
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${this.previewCardWidth}px)`,
        gridTemplateRows: `repeat(${rows}, ${cardHeight}px)`,
        gap: `${this.previewGap}px`,
        padding: '6px 12px',
        height: '100%',
        width: '100%',
        boxSizing: 'border-box',
        alignContent: 'start',
        justifyContent: 'center',
      };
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
    isPreviewLayout() {
      this.$nextTick(() => {
        this.onResize();
      });
    },
  },
  beforeDestroy() {
    clearInterval(this.interval);
    window.removeEventListener('orientationchange', this.onResize);
    document.removeEventListener('fullscreenchange', this.onResize);
    if (window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this.onResize);
    }
  },
};
</script>

<style scoped lang="scss">
.shopfloor-preview-grid__item {
  min-width: 0;
}
</style>
