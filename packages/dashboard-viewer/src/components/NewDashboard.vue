<template>
  <v-app>
    <v-app-bar
      app
      flat
      v-if="!isTV && !isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="z-index: 99"
    >
      <img
        :src="require(`@shopworx/assets/logo/${shopworxLogo}.png`)"
        contain
        class="mb-3"
        height="38"
      />
      <v-toolbar-title
        v-if="$vuetify.breakpoint.smAndUp"
        :class="
          $vuetify.breakpoint.mdAndUp
            ? 'headline font-weight-medium ml-4'
            : 'title pl-0'
        "
      >
        New dashboard
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn
        small
        outlined
        color="primary"
        class="text-none mr-2"
        @click="exitEditMode"
        v-if="widgetLength > 1 && editmode"
      >
        <v-icon left>mdi-flip-to-back</v-icon>
        Show output
      </v-btn>
      <v-btn
        small
        outlined
        color="primary"
        class="text-none mr-2"
        @click="editMode"
        v-if="!editmode"
      >
        <v-icon left>mdi-pencil-outline</v-icon>
        Edit
      </v-btn>
      <v-btn
        small
        outlined
        color="primary"
        class="text-none mr-2"
        @click="previewDashboard"
        v-if="!isMobile && !editmode"
      >
        <v-icon left>mdi-television</v-icon>
        Preview
      </v-btn>
      <v-btn
        small
        exact
        outlined
        color="primary"
        class="text-none mr-2"
        :to="{ name: 'home' }"
      >
        <v-icon left>mdi-home-outline</v-icon>
        Home
      </v-btn>
    </v-app-bar>
    <v-main>
      <v-container
        fluid
        class="d-flex"
        v-resize="onResize"
        style="padding: 0px"
        id="dashboard-container"
        :class="theme.isDark ? '' : 'grey lighten-5'"
        :style="`height: calc(100vh - ${isFullscreen ? 0 : 64}px);`"
      >
        <div
          class="custom-dashboard"
          :class="{ dragging: dragging.active }"
          v-if="editmode"
        >
          <div
            style="margin: 0 auto"
            :style="`height: ${height}px; width: ${width}px;`"
          >
            <div style="height: 100%; width: 100%">
              <dashboard-creator-layout
                :scale="scale"
                :layout="layout"
                :widgets="widgets"
                :dragging="dragging"
                @edit="editWidget"
                @duplicate="duplicate"
              />
            </div>
          </div>

          <div class="widget-chooser">
            <v-dialog width="500" v-model="dialog">
              <template v-slot:activator="{ on, attrs }">
                <v-btn block v-on="on" v-bind="attrs" color="primary">
                  Add new widget
                </v-btn>
              </template>
              <v-card>
                <v-card-title>
                  <span class="headline">Add widget</span>
                </v-card-title>

                <v-card-text class="pb-0">
                  <v-select
                    item-text="name"
                    item-value="value"
                    v-model="selected"
                    label="Widget type"
                    :items="widgetTypes"
                    @change="onTypeSelect"
                    return-object
                    required
                    v-if="!isFooterWidget"
                  ></v-select>

                  <v-text-field
                    label="Title"
                    v-model="newWidget.title"
                    required
                  ></v-text-field>

                  <template
                    v-if="Object.keys(selected).length !== 0 && !isFooterWidget"
                  >
                    <component
                      :is="`${selected.value}-options`"
                      :key="selected.value"
                      :data="newWidget.config"
                      @getData="setConfigData"
                      v-if="selected != {}"
                    />
                  </template>
                </v-card-text>

                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn text @click="closeForm" color="blue darken-1">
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
                  <v-btn text @click="addWidget" color="blue darken-1" v-else>
                    Add
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
            <widget-chooser
              :widgets="widgets"
              :dragging="dragging"
              @delete-widget="deleteWidget"
            />
          </div>
        </div>
        <template v-else>
          <dashboard-layout
            :scale="scale"
            :width="width"
            :height="height"
            :layout="layout"
            :widgets="widgets"
          />
        </template>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
/* eslint-disable */
import { mapMutations, mapGetters, mapState } from "vuex";
import WidgetChooser from "@/components/new-dashboard/WidgetChooser.vue";
import DashboardLayout from "@/components/new-dashboard/DashboardLayout.vue";
import DashboardCreatorLayout from "@/components/new-dashboard/DashboardCreatorLayout.vue";
// options
import TextWidgetOptions from "@/components/new-dashboard/options/TextWidgetOptions.vue";
import ClockWidgetOptions from "@/components/new-dashboard/options/ClockWidgetOptions.vue";

export default {
  name: "NewDashboard",

  components: {
    WidgetChooser,
    DashboardLayout,
    TextWidgetOptions,
    ClockWidgetOptions,
    DashboardCreatorLayout,
  },

  inject: ["theme"],

  data() {
    return {
      scale: 0,
      width: 100,
      height: 100,
      selected: {},
      dialog: false,
      ratio: 16 / 9,
      editmode: true,
      indexOfEditing: null,
      isFooterWidget: false,
      dragging: {
        index: 0,
        active: false,
        cancelled: false,
      },
      layout: {
        cols: 12,
        rows: 16,
      },
      newWidget: {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        config: {},
        available: true,
      },
      widgets: [
        {
          x: 0,
          y: 14,
          w: 12,
          h: 2,
          config: {},
          available: false,
          title: "New dashboard",
          type: {
            name: "New dashboard",
            value: "dashboard-footer-widget",
          },
        },
      ],
      widgetTypes: [
        {
          name: "Text",
          value: "text-widget",
        },
        {
          name: "Clock",
          value: "clock-widget",
        },
      ],
    };
  },

  computed: {
    ...mapGetters("helper", ["isTV"]),
    ...mapState("helper", ["isFullscreen"]),
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
    widgetLength() {
      return this.widgets.filter((widget) => widget.available === false).length;
    },
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
  },

  watch: {
    isFullscreen() {
      this.onResize();
    },
  },

  methods: {
    ...mapMutations("helper", ['setIsFullscreen']),
    setConfigData(data) {
      this.newWidget.config = data;
    },

    editMode() {
      this.editmode = true;
    },

    exitEditMode() {
      this.editmode = false;
    },

    showLayout() {
      this.showlayout = !this.showlayout;
    },

    addWidget() {
      const widget = { ...this.newWidget };
      this.widgets.push(widget);
      this.dialog = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        config: {},
        available: true,
      };
      this.selected = {};
    },

    editWidget(value) {
      this.indexOfEditing = this.widgets.indexOf(value);
      if (value.type.value === "dashboard-footer-widget") {
        this.isFooterWidget = true;
      } else {
        this.isFooterWidget = false;
      }
      const widget = { ...value };
      widget.edit = true;
      this.newWidget = widget;
      this.selected = widget.type;
      this.dialog = true;
    },

    updateWidget() {
      delete this.newWidget.edit;
      this.$set(this.widgets, this.indexOfEditing, this.newWidget);
      this.dialog = false;
      this.isFooterWidget = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        available: true,
      };
      this.selected = {};
    },

    duplicate(value) {
      let widget = { ...value };
      widget.available = true;
      widget.title = `Copy of ${widget.title}`;
      this.widgets.push(widget);
    },

    onTypeSelect() {
      if (this.newWidget.edit) {
        this.$set(this.newWidget, "type", this.selected);
        this.$set(this.newWidget, "config", {});
      } else {
        this.$set(this.newWidget, "type", this.selected);
        this.$set(this.newWidget, "title", this.selected.name);
      }
    },

    closeForm() {
      this.dialog = false;
      this.isFooterWidget = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: "",
        title: "",
        config: {},
        available: true,
      };
      this.selected = {};
    },

    deleteWidget(index) {
      this.widgets.splice(index, 1);
    },

    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth - (this.editmode ? 200 : 0);

      if (winWidth / this.ratio < winHeight - 40) {
        var height = winWidth / this.ratio - 45;
        var width = height * this.ratio;
        this.width = width;
        this.height = height;
      } else {
        var width = winHeight * this.ratio - (this.isFullscreen ? 0 : 150);
        var height = width / this.ratio;
        this.width = width;
        this.height = height;
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },

    previewDashboard() {
      const doc = window.document;
      const docEl = doc.querySelector('#dashboard-container');

      docEl.onfullscreenchange = (event) => {
        const e = event.target;
        this.setIsFullscreen(document.fullscreenElement === e);
      };

      const requestFullScreen = docEl.requestFullscreen
        || docEl.mozRequestFullScreen
        || docEl.webkitRequestFullScreen
        || docEl.msRequestFullscreen;
      const cancelFullScreen = doc.exitFullscreen
        || doc.mozCancelFullScreen
        || doc.webkitExitFullscreen
        || doc.msExitFullscreen;

      if (!doc.fullscreenElement
        && !doc.mozFullScreenElement
        && !doc.webkitFullscreenElement
        && !doc.msFullscreenElement) {
        requestFullScreen.call(docEl);
        this.setIsFullscreen(true);
      } else {
        cancelFullScreen.call(doc);
        this.setIsFullscreen(false);
      }
    },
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
