<template>
  <!-- eslint-disable -->
  <div>
    <portal to="dashboard-title"> Custom dashbaord </portal>
    <v-container
      grid-list-lg
      fluid
      style="height: 100%"
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      class="py-0"
      v-resize="onResize"
    >
      <grid-layout
        :layout.sync="layout"
        :col-num="12"
        :row-height="30"
        :is-draggable="true"
        :is-resizable="true"
        :is-mirrored="false"
        :margin="[10, 10]"
        :use-css-transforms="true"
        :maxRows="3"
        :responsive="false"
        :preserveAspectRatio="true"
      >
        <grid-item
          v-for="item in layout"
          :x="item.x"
          :y="item.y"
          :w="item.w"
          :h="item.h"
          :i="item.i"
          :key="item.i"
          :static="item.static"
          style="border: 1px solid #000;"
        >
          {{ item.i }}
        </grid-item>
      </grid-layout>
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import VueGridLayout from "vue-grid-layout";
import { mapMutations, mapGetters, mapState } from "vuex";

export default {
  name: "CustomDashboard",
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
  },
  inject: ["theme"],
  data() {
    return {
      layout: [
        { x: 0, y: 0, w: 2, h: 4, i: "0", static: true },
        { x: 2, y: 0, w: 2, h: 4, i: "1" },
        { x: 4, y: 0, w: 2, h: 5, i: "2" },
        { x: 6, y: 0, w: 2, h: 3, i: "3" },
        { x: 8, y: 0, w: 2, h: 3, i: "4" },
      ],
    };
  },
  computed: {
    ...mapGetters("helper", ["isTV"]),
    ...mapState("helper", ["isFullscreen", "configDrawer"]),
    ...mapState("processDashboard", ["widgets"]),
    ...mapState("processDashboard", ["currentShift"]),
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
  },
  methods: {
    ...mapMutations("processDashboard", ["setWidgets"]),
    onResize() {
      let cHeight = 0;
      if (!this.isTV && !this.isFullscreen) {
        cHeight = window.innerHeight - 168 - 36;
      } else {
        cHeight = window.innerHeight - 168;
      }
      this.rowHeight = cHeight / 4;
    },
    deleteWidget(val) {
      const index = this.dashboardWidgets.findIndex(
        (widget) => widget.i === val
      );
      this.dashboardWidgets.splice(index, 1);
    },
    moveStart() {
      // this.dlayouts[0].items[4].locked = true;
      // this.$set(this.dlayouts[0].items[4], 'locked', true);
      // for (let i = 0; i <= this.dlayouts[0].items.length - 1; i++) {
      //   const objArray = this.dlayouts[0].items.filter(function(obj, index) {
      //     obj.index = index;
      //     return obj.x === i;
      //   });
      //   let value = objArray.reduce((n, {height}) => n + height, 0);
      //   if (value >= 4) {
      //     for (let j = 0; j <= objArray.length; j++) {
      //       if (objArray[j].index) {
      //         this.$set(this.dlayouts[0].items[objArray[j].index], 'locked', true);
      //       } else {
      //         this.$set(this.dlayouts[0].items[objArray[j].index], 'locked', false);
      //       }
      //     }
      //   }
      //
      // console.log(objArray);
      // objArray = [];
      // if (value >= 5) {
      //   this.$set(this.dlayouts[0].items[i], 'locked', true);
      // }
      // console.log(value);
      // value = 0;
      // }
    },
  },
};
</script>
<style>
.content {
  height: 100%;
  width: 100%;
  border: 2px solid #42b983;
}
</style>
