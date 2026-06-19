<template>
  <div ref="layoutRoot" class="layout-root">
    <v-window v-model="currentSlide" style="height:100%;">
      <v-window-item
        v-for="(layout, i) in layouts"
        :key="i"
        style="height:100%;"
      >
        <grid-layout
          :layout.sync="layout.widgets"
          :col-num="responsiveColNum(layout.column)"
          :row-height="rowHeight"
          :is-draggable="false"
          :is-resizable="false"
          :is-mirrored="false"
          :vertical-compact="true"
          :margin="gridMargin"
          :use-css-transforms="true"
        >
          <grid-item
            v-for="widget in layout.widgets"
            :key="widget.i"
            :x="responsiveX(widget, layout.column)"
            :y="widget.y"
            :w="responsiveW(widget, layout.column)"
            :h="widget.h"
            :i="widget.i"
          >
            <slot :widget="widget" />
          </grid-item>
        </grid-layout>
      </v-window-item>
    </v-window>
  </div>
</template>

<script>
import VueGridLayout from 'vue-grid-layout';
import { mapGetters, mapMutations, mapState } from 'vuex';

export default {
  name: 'AppLayout',
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
  },
  data: () => ({ resizeObserver: null }),
  computed: {
    ...mapState('indoramaMachineDashboard', ['currentScreen', 'rowHeight']),
    ...mapGetters('indoramaMachineDashboard', ['noOfScreens', 'layouts', 'slideShow']),
    currentSlide: {
      get() {
        return this.currentScreen;
      },
      set(val) {
        this.SET_CURRENT_SCREEN(val);
      },
    },
    gridMargin() {
      return this.$vuetify.breakpoint.smAndDown ? [4, 4] : [6, 6];
    },
  },
  watch: {
    slideShow: {
      immediate: true,
      handler(val) {
        if (this.interval) {
          clearInterval(this.interval);
        }
        if (val) {
          this.interval = setInterval(() => {
            this.nextSlide();
          }, val);
        }
      },
    },
  },
  mounted() {
    this.recalcRowHeight();
    this.resizeObserver = new ResizeObserver(() => {
      this.recalcRowHeight();
    });
    if (this.$refs.layoutRoot) {
      this.resizeObserver.observe(this.$refs.layoutRoot);
    }
  },
  beforeDestroy() {
    clearInterval(this.interval);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },
  methods: {
    ...mapMutations('indoramaMachineDashboard', ['SET_CURRENT_SCREEN', 'SET_ROW_HEIGHT']),

    recalcRowHeight() {
      if (!this.layouts.length) return;
      const layout = this.layouts[this.currentScreen] || this.layouts[0];
      const noOfRows = layout.row || 3;
      const el = this.$refs.layoutRoot;
      const containerHeight = el ? el.clientHeight : window.innerHeight;
      const margin = this.gridMargin[1];
      // total vertical margin = (noOfRows + 1) gaps
      const totalMargin = (noOfRows + 1) * margin;
      const rowH = Math.max(60, (containerHeight - totalMargin) / noOfRows);
      this.SET_ROW_HEIGHT(rowH);
    },

    responsiveColNum(configCols) {
      const bp = this.$vuetify.breakpoint.name;
      if (bp === 'xs') return 1;
      if (bp === 'sm') return Math.min(2, configCols);
      return configCols;
    },
    responsiveW(widget, configCols) {
      const bp = this.$vuetify.breakpoint.name;
      if (bp === 'xs') return 1;
      if (bp === 'sm') {
        return Math.min(widget.w, Math.min(2, configCols));
      }
      return widget.w;
    },
    responsiveX(widget, configCols) {
      const bp = this.$vuetify.breakpoint.name;
      if (bp === 'xs') return 0;
      if (bp === 'sm') {
        return widget.x % Math.min(2, configCols);
      }
      return widget.x;
    },

    nextSlide() {
      if (this.noOfScreens > 1) {
        this.currentSlide = (this.currentSlide + 1) % this.noOfScreens;
      }
    },
  },
};
</script>

<style scoped>
.layout-root {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
</style>
