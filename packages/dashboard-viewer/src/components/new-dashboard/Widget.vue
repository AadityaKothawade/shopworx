<template>
  <div
    class="widget"
    :style="style"
    @mousedown.left.prevent.stop="mousedown('drag', $event)"
  >
    <div class="content" ref="content">
      <component
        :is="component"
        :data="widget"
        :scale="scale"
        :render="render"
        class="dash-widget"
        :class="theme.isDark ? 'dark' : 'lite'"
        @updateConfig="updateConfig"
      />
    </div>
    <div
      class="close"
      @mousedown.prevent.stop
    >
      <v-menu offset-x>
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            dark
            icon
            v-bind="attrs"
            v-on="on"
          >
            <v-icon color="#333333">mdi-dots-vertical</v-icon>
          </v-btn>
        </template>
        <v-list class="widget-menu">
          <v-list-item class="item" @click="edit">
            <v-icon color="#333333" size="16" style="margin-right: 5px;">mdi-pencil</v-icon>
              Edit
          </v-list-item>
          <v-list-item
            class="item" @click="duplicate"
            v-if="widget.type.value !== 'footer-widget'"
          >
            <v-icon color="#333333" size="16" style="margin-right: 5px;">mdi-content-copy</v-icon>
              Make a copy
          </v-list-item>

          <v-list-item  class="item" @click="remove">
            <v-icon color="#333333" size="16" style="margin-right: 5px;">mdi-close</v-icon>
              Remove
          </v-list-item>
        </v-list>
      </v-menu>
    </div>
    <div
      class="resize-handle"
      @mousedown.left.prevent.stop="mousedown('resize', $event)"
    ></div>
  </div>
</template>

<script>
/* eslint-disable */
export default {
  name: 'widget',
  props: ['layout', 'widget', 'units', 'scale', 'render', 'theme'],

  computed: {
    style() {
      return {
        top: this.widget.y * this.units.v + '%',
        left: this.widget.x * this.units.h + '%',
        width: this.widget.w * this.units.h + '%',
        height: this.widget.h * this.units.v + '%',
      };
    },
    component() {
      const string = this.widget.type.value.replace('-widget', '');
      const widgetName = string[0].toUpperCase() + string.slice(1);

      return () => import('@/components/new-dashboard/widgets/' + widgetName + '.vue');
    }
  },

  methods: {
    mousedown(name, e) {
      let outer = document.defaultView.getComputedStyle(this.$el);
      let inner = document.defaultView.getComputedStyle(this.$refs.content);

      this.$emit(name, {
        widget: this.widget,
        event: e,
        initialPos: {
          left:
            parseFloat(outer.getPropertyValue('left')) +
            parseFloat(outer.getPropertyValue('padding-left')) +
            parseFloat(outer.getPropertyValue('border-left-width')),
          top:
            parseFloat(outer.getPropertyValue('top')) +
            parseFloat(outer.getPropertyValue('padding-top')) +
            parseFloat(outer.getPropertyValue('border-top-width')),
          width: parseFloat(inner.getPropertyValue('width')),
          height: parseFloat(inner.getPropertyValue('height')),
        },
      });
    },

    remove() {
      this.widget.available = true;
    },

    edit() {
      this.$emit('edit', this.widget);
    },

    duplicate() {
      this.$emit('duplicate', this.widget);
    },

    updateConfig(value) {
      this.$emit('updateConfig', { config: value, widget: this.widget });
    }
  },
};
</script>

<style lang="scss">
.widget-menu {
  padding: .2rem;
  .item {
    min-height: 0;
    cursor: pointer;
    font-size: 12px;
    padding: 6px 5px;
    &:hover {
      background: #ccc;
    }
  }
}

.dashboar-creator-layout {
  .widget {
    padding: 5px;
    position: absolute;
    z-index: 2;
    border-radius: 8px;

    .content {
      height: 100%;
    }

    .close {
      top: 5px;
      right: 5px;
      width: 23px;
      height: 23px;
      display: flex;
      position: absolute;
      text-align: center;
      justify-content: center;
    }

    .resize-handle {
      position: absolute;
      right: 5px;
      bottom: 5px;
      width: 12px;
      height: 12px;
      cursor: nwse-resize;
      border: 1px solid #ccc;
      background: #fff;

      &:hover {
        background-color: rgba(128, 128, 128, 0.1);
      }
    }
  }

  &.interact .widget {
    transition-property: top, left, width, height;
    transition-duration: 0.4s;
  }
}
.dash-widget {
  width: 100%;
  height: 100%;
  padding: 10px;
  overflow: hidden;
  border-radius: .5rem;
  box-shadow:
    0px 3px 1px -2px rgb(0 0 0 / 20%),
    0px 2px 2px 0px rgb(0 0 0 / 14%),
    0px 1px 5px 0px rgb(0 0 0 / 12%);
  span {
    font-size: 1.5vw;
  }
}
.dark {
  background: #1E1E1E;
}
.lite {
  background: #FFFFFF;
}
</style>
