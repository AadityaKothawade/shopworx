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
      <dashboard :id="'dashExample'">
        <dash-layout
          v-for="layout in dlayouts"
          v-bind="layout"
          :key="layout.breakpoint"
          :numberOfCols="12"
        >
          <dash-item
            v-for="item in layout.items"
            v-bind.sync="item"
            :key="item.id"
            :locked="item.locked"
            @moveStart="moveStart"
          >
            <div class="content rounded-lg">
              <div>
                {{ item.id }}
                <v-btn> Add </v-btn>
              </div>
            </div>
          </dash-item>
        </dash-layout>
      </dashboard>
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import VueGridLayout from 'vue-grid-layout';
import { Dashboard, DashLayout, DashItem } from "vue-responsive-dash";
import { mapMutations, mapGetters, mapState } from "vuex";

export default {
  name: "CustomDashboard",
  components: {
    GridLayout: VueGridLayout.GridLayout,
    GridItem: VueGridLayout.GridItem,
    Dashboard,
    DashLayout,
    DashItem,
  },
  inject: ["theme"],
  data() {
    return {
      dlayouts: [
        {
          breakpoint: "sm",
          numberOfCols: 12,
          items: [
            { id: "1", x: 0, y: 3, width: 4, height: 1, locked: true },
            { id: "2", x: 4, y: 0, width: 2, height: 2, locked: false },
            { id: "3", x: 6, y: 0, width: 3, height: 2, locked: false },
            { id: "4", x: 9, y: 0, width: 3, height: 2, locked: false},
            { id: "5", x: 0, y: 0, width: 4, height: 3, locked: true},
            { id: "6", x: 4, y: 2, width: 4, height: 2, locked: false},
            { id: "7", x: 8, y: 2, width: 4, height: 2, locked: false},
          ],
        },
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
    }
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
