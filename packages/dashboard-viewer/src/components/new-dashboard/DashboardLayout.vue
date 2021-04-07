<template>
  <div v-if="isMobile">
    <div class="dashboard-layout pa-5" style="width: 100%;">
      <div
        v-for="(widget, index) in activeWidgets"
        :key="index"
      >
        <component :is="widget.type.value" :data="widget" :scale="scale" />
      </div>
    </div>
  </div>
  <div :style="`height: ${height}px; width: ${width}px; margin: 0 auto;`" v-else>
    <div class="dashboard-layout pa-5">
      <div
        class="widget"
        v-for="(widget, index) in activeWidgets"
        :key="index"
        :style="style(widget)"
      >
        <component :is="widget.type.value" :data="widget" :scale="scale" />
      </div>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
import TextWidget from './widgets/Text.vue';
import ClockWidget from './widgets/Clock.vue';
import DashboardFooterWidget from './widgets/DashboardFooter.vue';

export default {
  name: 'DashboardLayout',
  props: ['layout', 'widgets', 'scale', 'height', 'width'],

  components: {
    TextWidget,
    ClockWidget,
    DashboardFooterWidget,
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
