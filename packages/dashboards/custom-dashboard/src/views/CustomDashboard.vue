<template>
  <!-- eslint-disable -->
  <div style="height: 100%;">
    <portal to="dashboard-title"> Custom dashbaord </portal>
    <v-container
      fluid
      style="height: calc(100vh - 64px);"
      ref="container"
      :class="theme.isDark ? '' : 'grey lighten-5'"
      class="d-flex"
      v-resize="onResize"
    >
      <div class="custom-dashboard" :class="{ dragging: dragging.active }">
        <div
          :style="`height: ${height}px; width: ${width}px;`"
          style="margin: 0 auto;"
        >
          <div ref="wrapper"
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
        <div class="widget-chooser">
          <v-dialog
            v-model="dialog"
            width="500"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                v-bind="attrs"
                v-on="on"
                color="primary"
                block
              >
              Add widget
              </v-btn>
            </template>
            <v-card>
              <v-card-title>
                <span class="headline">Widget</span>
              </v-card-title>

              <v-card-text>
                <v-select
                  :items="['Text', 'Clock']"
                  label="Widget type"
                  required
                  v-model="newWidget.type"
                  @change="onTypeSelect"
                ></v-select>
                <v-text-field
                  v-model="newWidget.title"
                  label="Title*"
                  required
                ></v-text-field>
              </v-card-text>

              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn
                  color="blue darken-1"
                  text
                  @click="closeForm"
                >
                  Close
                </v-btn>
                <v-btn
                  color="blue darken-1"
                  text
                  @click="addWidget"
                >
                  Add
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
          <widget-chooser :widgets="widgets" :dragging="dragging" />
        </div>
      </div>
      <!-- <dashboard-layout :layout="layout" :widgets="widgets"/> -->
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
      ratio: 16/9,
      dialog: false,
      dragging: {
        index: 0,
        active: false,
        cancelled: false,
      },
      layout: {
        cols: 12,
        rows: 12,
      },
      newWidget: {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        title: "",
        available: true,
        type: "",
      },
      widgets: [],
    };
  },

  computed: {
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
  },

  methods: {
    addWidget() {
      const widget = {...this.newWidget};
      widget.type = `${widget.type.toLowerCase()} widget`.replace(/ /g,"-");
      this.widgets.push(widget);
      this.dialog = false;
    },
    closeForm() {
      this.dialog = false;
    },
    onTypeSelect(e) {
      this.newWidget.title = e;
    },
    onResize() {
      const winHeight = window.innerHeight;
      const winWidth =  window.innerWidth;

      if (winWidth / this.ratio < (winHeight - 40)) {
        var height = winWidth / this.ratio;
        var width = (height) * this.ratio;
        this.height = height - 40;
        this.width = width - 40;
      } else {
        var width = winHeight * this.ratio;
        this.width = width - 90;
        var height = width / this.ratio;
        this.height = height - 90;
      }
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
</style>
