<template>
  <div class="dashboard-creator-layout" :class="interactClass">
    <template v-for="r in parseInt(layout.rows)">
      <template v-for="c in parseInt(layout.cols)">
        <div
          class="grid"
          :key="r + '-' + c"
          :class="{ right: c === layout.cols, bottom: r === layout.rows }"
          :style="{
            top: (r - 1) * units.v + '%',
            left: (c - 1) * units.h + '%',
            width: units.h + '%',
            height: units.v + '%',
          }"
        >
        </div>
      </template>
    </template>
    <template v-for="widget in widgets">
      <edit-widget
        :scale="scale"
        :units="units"
        :layout="layout"
        :key="widget.id"
        :widget="widget"
        @edit="edit"
        @resize="resizeStart"
        @drag="positionStart"
        @duplicate="duplicate"
        @updateConfig="updateConfig"
        :render="placeholder.hidden"
        :theme="theme"
        v-if="!widget.available"
      />
    </template>
    <div
      v-show="!placeholder.hidden"
      class="placeholder"
      :class="{ invalid: placeholder.invalid }"
      :style="placeholderStyle"
    ></div>
  </div>
</template>
<script>
/* eslint-disable */
import EditWidget from './EditWidget.vue';

export default {
  name: 'dashboard-creator-layout',
  props: ['layout', 'widgets', 'dragging', 'scale', 'theme'],

  components: {
    EditWidget,
  },
  data() {
    return {
      placeholder: {
        interaction: 'resize',
        hidden: true,
        invalid: false,
        unit: 'px',
        t: 0,
        l: 0,
        w: 1,
        h: 1,
      },
      units: {
        v: 0,
        h: 0,
      },
      editmode: false,
    };
  },

  computed: {
    placeholderStyle() {
      return {
        top: this.placeholder.t + this.placeholder.unit,
        left: this.placeholder.l + this.placeholder.unit,
        width: this.placeholder.w + this.placeholder.unit,
        height: this.placeholder.h + this.placeholder.unit,
      };
    },

    interactClass() {
      if (this.placeholder.hidden) return '';
      return 'interact ' + this.placeholder.interaction;
    },
  },

  watch: {
    'dragging.active'(v) {
      if (v) this.dragStart();
      else this.dragEnd();
    },
  },

  created() {
    this.calc();
    // this is internal and should not be reactive
    this.interact = {
      widget: null,
      handler: null,
      x0: 0,
      y0: 0,
      l0: 0,
      t0: 0,
      w0: 0,
      h0: 0,
      xu: 0,
      yu: 0,
      grid: null,
      dragging: 0,
    };
  },

  methods: {
    edit(value) {
      this.$emit('edit', value);
    },
    duplicate(value) {
      this.$emit('duplicate', value);
    },
    updateConfig(value) {
      this.$emit('updateConfig', value);
    },
    calc() {
      this.units.v = 100 / this.layout.rows;
      this.units.h = 100 / this.layout.cols;
    },

    //----------------------------------------------------------------------
    // resizing
    resizeStart(e) {
      this.interactStart(e, 'resize', this.resizeMove);
    },

    resizeMove(e) {
      this.placeholder.w = this.interact.w0 + e.clientX - this.interact.x0;
      this.placeholder.h = this.interact.h0 + e.clientY - this.interact.y0;

      this.maybeUpdateWidget(
        this.interact.widget.x,
        this.interact.widget.y,
        Math.max(1, Math.round(this.placeholder.w / this.interact.xu)),
        Math.max(1, Math.round(this.placeholder.h / this.interact.yu))
      );
    },

    //----------------------------------------------------------------------
    // positioning a widget on the layout
    positionStart(e) {
      this.interactStart(e, 'drag', this.positionMove);
    },

    positionMove(e) {
      this.placeholder.l = this.interact.l0 + e.clientX - this.interact.x0;
      this.placeholder.t = this.interact.t0 + e.clientY - this.interact.y0;

      this.maybeUpdateWidget(
        Math.round(this.placeholder.l / this.interact.xu),
        Math.round(this.placeholder.t / this.interact.yu),
        this.interact.widget.w,
        this.interact.widget.h
      );
    },

    //----------------------------------------------------------------------
    // drag and drop a widget from the chooser
    dragStart() {
      this.interact.dragging = false;
      this.$el.addEventListener('mouseenter', this.dragEnter, false);
      this.$el.addEventListener('mouseleave', this.dragLeave, false);
      this.$el.addEventListener('mousemove', this.dragOver, false);
    },

    dragEnter(e) {
      if (!this.dragging.active) return;
      this.interact.dragging = true;
      this.interact.x0 = this.interact.y0 = -1;

      this.placeholder.unit = '%';
      this.placeholder.hidden = false;
      this.placeholder.interaction = 'dnd';
      this.placeholder.invalid = false;
      this.placeholder.w = this.units.h * 2;
      this.placeholder.h = this.units.v * 2;

      this.createValidationGrid(null);
      this.calcInteractUnits();

      this.dragOver(e);
    },

    dragOver(e) {
      let bounds = this.$el.getBoundingClientRect();
      let x = Math.floor((e.clientX - bounds.left) / this.interact.xu);
      let y = Math.floor((e.clientY - bounds.top) / this.interact.yu);
      if (x == this.interact.x0 && y == this.interact.y0) return;

      this.interact.x0 = x;
      this.interact.y0 = y;
      this.placeholder.l = x * this.units.h;
      this.placeholder.t = y * this.units.v;

      this.placeholder.invalid = !this.validateWidget(x, y, 2, 2);
    },

    dragLeave() {
      this.placeholder.hidden = true;
      this.interact.dragging = false;
    },

    dragEnd() {
      this.$el.removeEventListener('mouseenter', this.dragEnter, false);
      this.$el.removeEventListener('mouseleave', this.dragLeave, false);
      this.$el.removeEventListener('mousemove', this.dragOver, false);
      this.interactCleanup();

      if (
        !this.interact.dragging ||
        this.dragging.cancelled ||
        this.placeholder.invalid
      )
        return;

      let c = this.widgets[this.dragging.index];
      if (c && c.available) {
        c.available = false;
        c.x = this.interact.x0;
        c.y = this.interact.y0;
        c.w = c.h = 2;
      }
    },

    //----------------------------------------------------------------------
    // code shared between resize/position
    interactStart(e, type, handler) {
      this.placeholder.unit = 'px';
      this.placeholder.hidden = false;
      this.placeholder.invalid = false;
      this.placeholder.interaction = type;
      this.placeholder.t = this.interact.t0 = e.initialPos.top;
      this.placeholder.l = this.interact.l0 = e.initialPos.left;
      this.placeholder.w = this.interact.w0 = e.initialPos.width;
      this.placeholder.h = this.interact.h0 = e.initialPos.height;
      this.interact.x0 = e.event.clientX;
      this.interact.y0 = e.event.clientY;
      this.interact.widget = e.widget;
      this.interact.handler = handler;

      this.calcInteractUnits();
      this.createValidationGrid(e.widget);

      document.documentElement.addEventListener(
        'mousemove',
        this.interact.handler,
        false
      );
      document.documentElement.addEventListener(
        'mouseup',
        this.interactStop,
        false
      );
    },

    interactStop() {
      document.documentElement.removeEventListener(
        'mousemove',
        this.interact.handler,
        false
      );
      document.documentElement.removeEventListener(
        'mouseup',
        this.interactStop,
        false
      );
      this.interactCleanup();
    },

    //----------------------------------------------------------------------
    // helpers, etc.
    calcInteractUnits() {
      let cs = document.defaultView.getComputedStyle(this.$el);
      this.interact.xu = Math.floor(parseInt(cs.width) / this.layout.cols);
      this.interact.yu = Math.floor(parseInt(cs.height) / this.layout.rows);
    },

    createValidationGrid(ref) {
      let rows = parseInt(this.layout.rows);
      let cols = parseInt(this.layout.cols);

      this.interact.grid = new Array(rows);
      for (let r = 0; r < rows; r++) {
        let a = (this.interact.grid[r] = new Array(cols));
        for (let c = 0; c < cols; c++) a[c] = 1;
      }

      for (let i = 0; i < this.widgets.length; i++) {
        let c = this.widgets[i];
        if (c === ref || c.available) continue;
        for (let j = 0; j < c.h; j++) {
          for (let k = 0; k < c.w; k++)
            this.interact.grid[c.y + j][c.x + k] = 0;
        }
      }
    },

    validateWidget(x, y, w, h) {
      for (let j = 0; j < h; j++) {
        for (let k = 0; k < w; k++) {
          let r = this.interact.grid[y + j];
          if (!r || !r[x + k]) return false;
        }
      }
      return true;
    },

    maybeUpdateWidget(x, y, w, h) {
      let c = this.interact.widget;
      if (c.x == x && c.y == y && c.w == w && c.h == h) {
        this.placeholder.invalid = false;
        return;
      }

      if (this.validateWidget(x, y, w, h)) {
        c.x = x;
        c.y = y;
        c.w = w;
        c.h = h;
        this.placeholder.invalid = false;
      } else {
        this.placeholder.invalid = true;
      }
    },

    interactCleanup() {
      this.placeholder.hidden = true;
      this.interact.widget = null;
      this.interact.grid = null;
    },

    minColumns() {
      let min = 1;
      for (let i = 0; i < this.widgets.length; i++) {
        let c = this.widgets[i];
        if (!c.available) min = Math.max(min, c.x + c.w);
      }
      return min;
    },
    minRows() {
      let min = 1;
      for (let i = 0; i < this.widgets.length; i++) {
        let c = this.widgets[i];
        if (!c.available) min = Math.max(min, c.y + c.h);
      }
      return min;
    },
  },
};
</script>

<style lang="scss">
.dashboard-creator-layout {
  margin: 0;
  height: 100%;
  flex: 1 1 auto;
  overflow: hidden;
  border-radius: 8px;
  position: relative;
  border: 1px solid #ddd;

  &,
  * {
    box-sizing: border-box;
  }

  .grid {
    z-index: 1;
    display: flex;
    position: absolute;
    text-align: center;
    border-style: solid;
    border-color: #eee;
    flex-direction: column;
    justify-content: center;
    border-width: 0 1px 1px 0;

    &.right {
      border-right-width: 0;
    }
    &.bottom {
      border-bottom-width: 0;
    }
  }

  .placeholder {
    z-index: 3;
    position: absolute;
    border: 1px solid #10B981;
    transition: background-color 0.6s;
    background-color: rgba(52, 211, 123, 0.1);

    &.invalid {
      border-color: #ffa7a7 !important;
      background-color: rgba(255, 0, 0, 0.1) !important;
    }
  }

  &.interact {
    &.resize {
      cursor: nwse-resize;
    }

    &.drag {
      cursor: move;
    }

    &.dnd {
      .placeholder {
        border-color: 1px solid #10B981;
        background-color: rgba(52, 211, 153, 0.1);
        transition-property: top, left, width, height, background-color;
        transition-duration: 0.4s, 0.4s, 0.4s, 0.4s, 0.6s;
      }
    }
  }
}
</style>
