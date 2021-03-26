<template>
  <!-- eslint-disable -->
  <div style="height: 100%;">
    <portal to="dashboard-title"> Custom dashbaord </portal>
    <v-container
      fluid
      style="height: calc(100vh - 64px);"
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      class="d-flex scaleable-wrapper"
      v-resize="onResize"
    >
      <div class="custom-dashboard" :class="{ dragging: dragging.active }">
        <div :style="`height: ${height}px; width: ${width}px;`">
          <div
            class="very-specific-design" ref="wrapper"
            style="height: 100%; width: 100%;"
          >
            <dashboard-creator-layout
              ref="layout"
              :layout="layout"
              :widgets="widgets"
              :dragging="dragging"
              style="border: 1px solid; height: 100%;"
            />
          </div>
        </div>
        <widget-chooser :widgets="widgets" :dragging="dragging" />
      </div>
      <!-- <dashboard-layout :layout="layout" :widgets="widgets" :data="data" /> -->
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import WidgetChooser from "../components/dashboard/WidgetChooser.vue";
import DashboardCreatorLayout from "../components/dashboard/DashboardCreatorLayout.vue";
import DashboardLayout from "../components/dashboard/DashboardLayout.vue";

export default {
  name: "CustomDashboard",
  components: {
    WidgetChooser,
    DashboardCreatorLayout,
    DashboardLayout,
  },
  inject: ["theme"],
  data() {
    return {
      width: 100,
      height: 100,
      stopHeight: false,
      dragging: {
        active: false,
        cancelled: false,
        index: 0,
      },
      layout: {
        cols: 12,
        rows: 12,
      },
      widgets: [
        {
          id: 1,
          x: 0,
          y: 0,
          w: 2,
          h: 2,
          text: "Widget 1",
          available: false,
          comp: "dummy-widget",
        },
        {
          id: 2,
          x: 3,
          y: 3,
          w: 2,
          h: 2,
          text: "Widget 2",
          available: false,
          comp: "dummy-widget",
        },
        {
          id: 3,
          x: 6,
          y: 5,
          w: 2,
          h: 2,
          text: "Widget 3",
          available: false,
          comp: "dummy-widget",
        },
        {
          id: 4,
          x: 1,
          y: 4,
          w: 2,
          h: 2,
          text: "Widget 4",
          available: true,
          comp: "dummy-widget",
        },
      ],
      data: {
				1: { content: 'some text' },
				2: { content: 'some text 2' },
				3: { content: 'some text 3' },
				4: { content: 'some text 4' }
			}
    };
  },
  computed: {
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
  },
  methods: {
    onResize() {
      // aspectRatio = width / height
      // widthT = heightT * aspectRatio
      // heightT = widthT / aspectRatio
      // if (
      //   window.innerHeight < window.screen.height
      //   && window.innerWidth == window.screen.width
      //   ) {
      //     var width = window.innerHeight * (16/9);
      //     this.width = width - 100;
      //     var height = width / (16/9)
      //     this.height = height - 100;
      // } else {
      //   var height = window.innerWidth / (16/9)
      //   this.height = height - 40;
      //   var width = height * (16/9);
      //   this.width = width - 40;
      //   // console.log(height);
      // }
        if (window.innerWidth / (16/9) < (window.innerHeight - 48)) {
          var height = window.innerWidth / (16/9)
          var width = height * (16/9);
          this.height = height - 40;
          this.width = width - 40;
        } else {
          var width = window.innerHeight * (16/9);
          this.width = width - 90;
          var height = width / (16/9)
          this.height = height - 90;
        }

/////////////////////////////////////////////////////////////
      // if (window.innerWidth > window.innerHeight) {
      //   var width = window.innerHeight * (16/9);
      //   this.width = width - 90;
      //   var height = width / (16/9)
      //   this.height = height - 90;
      //   console.log(width);
      // } else {
      //   var height = window.innerWidth / (16/9)
      //   this.height = height - 40;
      //   var width = height * (16/9);
      //   this.width = width - 40;
      //   // console.log(height);
      // }
      // console.log(ratio);
      // console.log("height:" + window.innerHeight);
      // console.log("Width:" + window.innerWidth);
      // if (wrapper.clientHeight >= window.innerHeight - 90) {
      //   var h = (wrapper.clientHeight - window.innerHeight + 200) / wrapper.clientHeight * 100;
      //   this.width = 100 - h;
      // }
      // if (wrapper.clientWidth >= window.innerWidth) {
      //   var w = (wrapper.clientWidth - window.innerWidth) / wrapper.clientHeight * 100;
      //   this.height = 100 - w;
      // }
///////////////////////////////////////////
// if (
      //   window.innerHeight < window.screen.height
      //   && window.innerWidth == window.screen.width
      //   ) {
      //     var width = window.innerHeight * (16/9);
      //     this.width = width - 100;
      //     var height = width / (16/9)
      //     this.height = height - 100;
      // } else {
      //   var height = window.innerWidth / (16/9)
      //   this.height = height - 40;
      //   var width = height * (16/9);
      //   this.width = width - 40;
      //   // console.log(height);
      // }
    }
  },
};
</script>
<style lang="scss">
.custom-dashboard {
	flex: 1 1 auto;
	display: flex;
	flex-direction: row;
	&.dragging {
		cursor: move;
	}
}
// .very-specific-design {
//   padding: 50px;
//   text-align: center;
//   background: white;
//   position: relative;
//   left: 50%;
//   top: 50%;
//   transform: translate(-50%, -50%);
//   transform-origin: center center;
// }

// .scaleable-wrapper {
//   padding: 20px;
//   resize: both;
//   position: relative;
//   background: #666;
//   height: 400px;
// }
</style>
