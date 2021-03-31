<template>
  <!-- eslint-disable -->
  <div style="height: 100%;">
    <portal to="dashboard-title"> Custom dashbaord </portal>
    <v-container
      fluid
      class="d-flex"
      ref="container"
      v-resize="onResize"
      style="height: calc(100vh - 64px);"
      :class="theme.isDark ? '' : 'grey lighten-5'"
    >
      <div class="custom-dashboard" :class="{ dragging: dragging.active }" v-if="!showlayout">
        <div
          style="margin: 0 auto;"
          :style="`height: ${height}px; width: ${width}px;`"
        >
          <div
            ref="wrapper"
            style="height: 100%; width: 100%;"
          >
            <dashboard-creator-layout
              ref="layout"
              :layout="layout"
              @edit="editWidget"
              :widgets="widgets"
              :dragging="dragging"
              style="border: 1px solid #bbb; height: 100%;"
            />
          </div>
        </div>

        <div class="widget-chooser">
          <v-dialog
            width="500"
            v-model="dialog"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-btn
                block
                v-on="on"
                v-bind="attrs"
                color="primary"
              >
              Add new widget
              </v-btn>
            </template>
            <v-card>
              <v-card-title>
                <span class="headline">Widget</span>
              </v-card-title>

              <v-card-text>
                <v-select
                  item-text="name"
                  item-value="value"
                  v-model="selected"
                  label="Widget type"
                  :items="widgetTypes"
                  @change="onTypeSelect"
                  return-object
                  required
                ></v-select>
                <v-text-field
                  label="Title"
                  v-model="newWidget.title"
                  required
                ></v-text-field>
                <v-text-field
                  label="Message"
                  v-model="newWidget.message"
                  v-if="selected.value === 'text-widget'"
                ></v-text-field>
              </v-card-text>

              <v-card-actions>
                <v-spacer></v-spacer>
                <v-btn
                  text
                  @click="closeForm"
                  color="blue darken-1"
                >
                  Close
                </v-btn>
                <v-btn
                  text
                  @click="updateWidget"
                  color="blue darken-1"
                  v-if="newWidget.edit"
                >
                  Update
                </v-btn>
                <v-btn
                  text
                  @click="addWidget"
                  color="blue darken-1"
                  v-else
                >
                  Add
                </v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
          <widget-chooser :widgets="widgets" :dragging="dragging" />
          <button @click="showLayout">show</button>
        </div>
      </div>
      <template v-else>
        <button @click="showLayout">exit</button>
        <dashboard-layout :layout="layout" :widgets="widgets" />
      </template>
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import WidgetChooser from "../components/dashboard/WidgetChooser.vue";
import DashboardLayout from "../components/dashboard/DashboardLayout.vue";
import DashboardCreatorLayout from "../components/dashboard/DashboardCreatorLayout.vue";

export default {
  name: "CustomDashboard",

  components: {
    WidgetChooser,
    DashboardLayout,
    DashboardCreatorLayout,
  },

  inject: ["theme"],

  data() {
    return {
      width: 100,
      height: 100,
      widgets: [],
      selected: {},
      ratio: 16/9,
      dialog: false,
      showlayout: false,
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
        type: "",
        title: "",
        available: true,
      },
      widgetTypes: [
        {
          name: 'Text',
          value: 'text-widget'
        },
        {
          name: 'Clock',
          value: 'clock-widget',
        },
      ],
      indexOfEditing: null,
    };
  },

  computed: {
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
  },

  methods: {
    showLayout() {
      this.showlayout = !this.showlayout;
    },

    addWidget() {
      const widget = {...this.newWidget};
      widget.type = widget.type;
      this.widgets.push(widget);
      this.dialog = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        available: true,
      };
    },

    editWidget(value) {
      this.indexOfEditing = this.widgets.indexOf(value);
      const widget = {...value};
      widget.edit = true;
      this.newWidget = widget;
      this.selected = widget.type;
      this.dialog = true;
    },

    updateWidget() {
      delete this.newWidget.edit;
      this.$set(this.widgets, this.indexOfEditing, this.newWidget);
      this.dialog = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        available: true,
      };
    },

    onTypeSelect() {
      if (this.newWidget.edit) {
        this.$set(this.newWidget, 'type', this.selected);
      } else {
        this.$set(this.newWidget, 'type', this.selected);
        this.$set(this.newWidget, 'title', this.selected.name);
      }
    },

    closeForm() {
      this.dialog = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        title: "",
        available: true,
        type: "",
      };
    },

    onResize() {
      const winHeight = window.innerHeight;
      const winWidth =  window.innerWidth;

      if (winWidth / this.ratio < (winHeight - 40)) {
        var height = (winWidth / this.ratio) - 60;
        var width = height * this.ratio;
        this.height = height;
        this.width = width;
      } else {
        var width = (winHeight * this.ratio) - 180;
        var height = width / this.ratio;
        this.width = width;
        this.height = height;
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
