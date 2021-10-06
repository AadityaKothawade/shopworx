<template>
  <div v-if="isMobile" style="width: 100%;">
    <div class="dashboard-layout pa-5" style="width: 100%;">
      <div
        v-for="(widget, index) in activeWidgets"
        :key="index"
      >
        <show-widget
          :scale="1"
          class="mb-4"
          :widget="widget"
          v-if="widget.type.value !== 'footer-widget'"
        />
      </div>
    </div>
  </div>
  <div :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`" v-else>
    <div class="dashboard-layout pa-5">
      <div
        class="widget"
        :key="index"
        :style="style(widget)"
        v-for="(widget, index) in activeWidgets"
      >
        <show-widget
          :scale="scale"
          :theme="theme"
          :widget="widget"
        />
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
import ShowWidget from './ShowWidget.vue'

export default {
  name: 'DashboardLayout',
  props: ['layout', 'widgets', 'scale', 'height', 'width', 'theme'],

  components: {
    ShowWidget,
  },

  data() {
    return {
      v: 0,
      h: 0,
    };
  },

  created() {
    this.calc();
  },

  computed: {
    activeWidgets() {
      return this.widgets.filter((widget) => widget.available === false);
    },
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  methods: {
    calc() {
      this.v = 100 / this.layout.rows;
      this.h = 100 / this.layout.cols;
    },
    style(widget) {
      return {
        top: widget.y * this.v + '%',
        left: widget.x * this.h + '%',
        width: widget.w * this.h + '%',
        height: widget.h * this.v + '%',
      };
    },
  },
};
</script>
<style lang="scss">
.dashboard-layout {
  height: 100%;
  flex: 1 1 auto;
  position: relative;
  margin: 0;
  overflow: hidden;
  &,
  * {
    box-sizing: border-box;
  }
  .widget {
    padding: 5px;
    position: absolute;
    > * {
      height: 100%;
      display: inline-block;
    }
  }
}
</style>
