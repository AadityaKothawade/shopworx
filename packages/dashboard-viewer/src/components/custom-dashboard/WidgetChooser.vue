<template>
  <div class="inner">
    <template v-for="(widget, index) in widgets">
      <div class="widget-outer" v-if="widget.available" :key="index">
        <button
          class="delete"
          :class="{ hidden: dragging.active && index === dragging.index }"
          @click="showDialog(index, widget.title)"
          v-if="widget.type.value !== 'footer-widget'"
          title="delete"
        >
          <v-icon small> mdi-delete-outline </v-icon>
        </button>
        <div
          class="widget"
          :class="{
            dragging: dragging.active && index === dragging.index,
            dark: theme.isDark,
            lite : !theme.isDark
            }"
          @mousedown.left.prevent.stop="mousedown(index, $event)"
        >
          {{ widget.title }}
        </div>
      </div>
    </template>
    <v-row justify="center">
      <v-dialog v-model="dialog" persistent max-width="290">
        <v-card>
          <v-card-title class="headline">
            Are you sure?
          </v-card-title>
          <v-card-text>
            You want to delete this "{{ widgetName }}" widget.
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn color="green darken-1" text @click="dialog = false">
              No
            </v-btn>
            <v-btn color="green darken-1" text @click="deleteWidget">
              Yes
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-row>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'widget-chooser',
  props: ['widgets', 'dragging', 'theme'],
  data() {
    return {
      dialog: false,
      index: null,
      widgetName: '',
    };
  },

  methods: {
    showDialog(index, name) {
      this.widgetName = name,
      this.index = index;
      this.dialog = true;
    },
    deleteWidget() {
      this.$emit('delete-widget', this.index);
      this.dialog = false;
    },
    cancelDelete() {
      this.dialog = false;
      this.index = null;
    },
    mousedown(index, e) {
      let cs = document.defaultView.getComputedStyle(e.target);
      let bounds = e.target.getBoundingClientRect();

      this.dX = bounds.left - e.clientX;
      this.dY = bounds.top - e.clientY;

      this.dragElement = e.target;
      this.dragElement.style.width = parseFloat(cs.width) + 'px';
      this.dragElement.style.height = this.dragElement.parentElement.style.height =
        parseFloat(cs.height) + 'px';

      this.dragMove(e);

      document.documentElement.addEventListener(
        'mousemove',
        this.dragMove,
        false
      );
      document.documentElement.addEventListener(
        'mouseup',
        this.dragStop,
        false
      );
      document.documentElement.addEventListener('keydown', this.keyDown, false);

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
      this.dragElement.style.left = e.clientX + this.dX + 'px';
      this.dragElement.style.top = e.clientY + this.dY + 'px';
    },

    dragStop() {
      document.documentElement.removeEventListener(
        'mousemove',
        this.dragMove,
        false
      );
      document.documentElement.removeEventListener(
        'mouseup',
        this.dragStop,
        false
      );
      document.documentElement.removeEventListener(
        'keydown',
        this.keyDown,
        false
      );

      this.dragElement.parentElement.removeAttribute('style');
      this.dragElement.removeAttribute('style');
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
    top: 50px;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 10px 10px 0;
    overflow: auto;
  }

  .widget-outer {
    margin: 0 0 10px;
    position: relative;
    .delete {
      position: absolute;
      top: 0;
      right: 0;
      z-index: 9;
      padding: 0 4px;
      &.hidden {
        display: none;
      }
    }
  }

  .widget {
    padding: 15px 10px;
    text-align: center;
    text-overflow: ellipsis;
    overflow: hidden;
    position: relative;
    box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);

    &.dragging {
      pointer-events: none;
      position: fixed;
      z-index: 1000;
      opacity: 0.8;
    }
  }
}
</style>
