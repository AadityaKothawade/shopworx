<template>
  <div ref="frame" class="dashboard-scale-frame">
    <div class="dashboard-scale-frame__stage" :style="stageStyle">
      <slot />
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardScaleFrame',
  props: {
    width: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      required: true,
    },
    fitMode: {
      type: String,
      default: 'contain',
    },
  },
  data() {
    return {
      scaleX: 1,
      scaleY: 1,
      resizeObserver: null,
    };
  },
  computed: {
    stageStyle() {
      return {
        height: `${this.height}px`,
        transform: `scale(${this.scaleX}, ${this.scaleY})`,
        width: `${this.width}px`,
      };
    },
  },
  mounted() {
    this.resizeObserver = new ResizeObserver(this.updateScale);
    this.resizeObserver.observe(this.$refs.frame);
    this.updateScale();
  },
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },
  methods: {
    updateScale() {
      const { frame } = this.$refs;
      if (!frame.clientWidth || !frame.clientHeight) return;

      const scaleX = frame.clientWidth / this.width;
      const scaleY = frame.clientHeight / this.height;
      const scale = Math.min(scaleX, scaleY);

      this.scaleX = this.fitMode === 'stretch' ? scaleX : scale;
      this.scaleY = this.fitMode === 'stretch' ? scaleY : scale;
    },
  },
};
</script>

<style scoped>
.dashboard-scale-frame {
  align-items: center;
  display: flex;
  height: 100%;
  justify-content: center;
  overflow: hidden;
  width: 100%;
}

.dashboard-scale-frame__stage {
  flex-shrink: 0;
  transform-origin: center center;
}
</style>
