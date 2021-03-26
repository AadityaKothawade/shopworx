<template>
  <div class="widget-chooser">
    <div class="inner">
      <template v-for="(widget, index) in widgets">
        <div
          class="widget-outer"
          v-if="widget.available"
          :key="widget.id"
        >
          <div
            class="widget"
            :class="{ dragging: dragging.active && index === dragging.index }"
            @mousedown.left.prevent.stop="mousedown(index, $event)"
          >
            {{ widget.text }}
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: "widget-chooser",
  props: ["widgets", "dragging"],

  methods: {
    mousedown(index, e) {
      let cs = document.defaultView.getComputedStyle(e.target);
      let bounds = e.target.getBoundingClientRect();

      this.dX = bounds.left - e.clientX;
      this.dY = bounds.top - e.clientY;

      this.dragElement = e.target;
      this.dragElement.style.width = parseFloat(cs.width) + "px";
      this.dragElement.style.height = this.dragElement.parentElement.style.height =
        parseFloat(cs.height) + "px";

      this.dragMove(e);

      document.documentElement.addEventListener(
        "mousemove",
        this.dragMove,
        false
      );
      document.documentElement.addEventListener(
        "mouseup",
        this.dragStop,
        false
      );
      document.documentElement.addEventListener("keydown", this.keyDown, false);

      this.dragging.active = true;
      this.dragging.cancelled = false;
      this.dragging.index = index;
    },

    keyDown(e) {
      if (e.keyCode === 27) {
        this.dragging.cancelled = true;
        this.dragStop();
      }
    },

    dragMove(e) {
      this.dragElement.style.left = e.clientX + this.dX + "px";
      this.dragElement.style.top = e.clientY + this.dY + "px";
    },

    dragStop() {
      document.documentElement.removeEventListener(
        "mousemove",
        this.dragMove,
        false
      );
      document.documentElement.removeEventListener(
        "mouseup",
        this.dragStop,
        false
      );
      document.documentElement.removeEventListener(
        "keydown",
        this.keyDown,
        false
      );

      this.dragElement.parentElement.removeAttribute("style");
      this.dragElement.removeAttribute("style");
      this.dragElement = null;

      this.dragging.active = false;
    },
  },
};
</script>

<style lang="scss">
.widget-chooser {
  padding: 0 10px;
  border-left: 1px solid #bbb;
  flex: 0 0 200px;
  position: relative;

  .inner {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 10px 10px 0;
    overflow: auto;
  }

  .widget-outer {
    margin: 0 0 10px;
  }

  .widget {
    padding: 15px 10px;
    border: 1px solid #ccc;
    background: #f4f4f4;
    text-align: center;
    text-overflow: ellipsis;
    overflow: hidden;

    &.dragging {
      pointer-events: none;
      position: fixed;
      z-index: 1000;
      opacity: 0.8;
    }
  }
}
</style>
