<template>
  <!-- eslint-disable -->
  <div style="height: 100%;">
    <portal to="dashboard-title"> Custom dashboard </portal>
    <portal to="dashboard-actions">
      <v-btn
        small
        outlined
        color="primary"
        class="text-none mr-2"
        @click="exitEditMode"
        v-if="editmode"
      >
        <v-icon left>mdi-flip-to-back</v-icon>
        Exit
      </v-btn>
    </portal>
    <portal to="dashboard-edit-mode">
      <v-btn @click="editMode" text>
        <v-icon left color="primary">
          mdi-pencil
        </v-icon>
          Edit mode
      </v-btn>
    </portal>
    <v-container
      fluid
      class="d-flex"
      v-resize="onResize"
      :style="`height: calc(100vh - ${isFullscreen ? 0 : 64}px);`"
      style="padding: 0px;"
      :class="theme.isDark ? '' : 'grey lighten-5'"
    >
      <div
        class="custom-dashboard"
        :class="{ dragging: dragging.active }"
        v-if="editmode"
      >
        <div
          style="margin: 0 auto;"
          :style="`height: ${height}px; width: ${width}px;`"
          ref="dashLayout"
        >
          <div style="height: 100%; width: 100%;">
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

                <template v-if="Object.keys(selected).length !== 0 && !isFooterWidget">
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
          <widget-chooser
            :widgets="widgets"
            :dragging="dragging"
            @delete-widget="deleteWidget"
          />
        </div>
      </div>
      <template v-else>
        <div
          style="margin: 0 auto;"
          :style="`height: ${height}px; width: ${width}px;`"
          ref="dashLayout"
        >
          <dashboard-layout
            :scale="scale"
            :layout="layout"
            :widgets="widgets"
            v-if="widgetLength > 1"
          />
          <div
            class="d-flex justify-center align-center rounded-lg"
            style="height: 100%; border: 1px dashed #ddd; background: #fff;"
            v-else
          >
            <div style="max-width: 500px; text-align: center;">
              <p :style="`font-size: calc(${scale} * 1.5rem)`">
                It looks like you did not add any widgets to your dashboard yet!
              </p>
              <v-btn
                large
                color="primary"
                class="d-block"
                @click="editMode"
                style="margin: 0 auto;"
                :style="`font-size: calc(${scale} * 0.8rem)`"
              >
                Edit mode
              </v-btn>
            </div>
          </div>
        </div>
      </template>
    </v-container>
  </div>
</template>

<script>
/* eslint-disable */
import { mapMutations, mapGetters, mapState } from 'vuex';
import WidgetChooser from "../components/dashboard/WidgetChooser.vue";
import DashboardLayout from "../components/dashboard/DashboardLayout.vue";
import DashboardCreatorLayout from "../components/dashboard/DashboardCreatorLayout.vue";
// options
import TextWidgetOptions from "../components/dashboard/options/TextWidgetOptions.vue";
import ClockWidgetOptions from "../components/dashboard/options/ClockWidgetOptions.vue";

export default {
  name: "CustomDashboard",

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
      width: 100,
      height: 100,
      ratio: 16/9,
      scale: 0,
      selected: {},
      dialog: false,
      editmode: false,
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
          x:0,
          y:14,
          w:12,
          h:2,
          config: {},
          available: false,
          title: "Dashboard footer",
          type: {
            name: "Dashboard footer",
            value: "dashboard-footer-widget"
          },
        },
      ],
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
    };
  },

  computed: {
    ...mapGetters('helper', ['isTV']),
    ...mapState('helper', ['isFullscreen']),
    shopworxLogo() {
      return this.$vuetify.theme.dark ? "shopworx-dark" : "shopworx-light";
    },
    widgetLength() {
      return this.widgets.filter(widget => widget.available === false).length;
    }
  },

  watch: {
    isFullscreen() {
      this.onResize();
    }
  },

  methods: {
    ...mapMutations('helper', ['setConfigDrawer']),
    setConfigData(data) {
      this.newWidget.config = data;
    },

    editMode() {
      this.editmode = true;
      this.setConfigDrawer(false);
    },

    exitEditMode() {
      this.editmode = false;
    },

    showLayout() {
      this.showlayout = !this.showlayout;
    },

    addWidget() {
      const widget = {...this.newWidget};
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
      if (value.type.value === 'dashboard-footer-widget') {
        this.isFooterWidget = true;
      } else {
        this.isFooterWidget = false;
      }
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
        this.$set(this.newWidget, 'type', this.selected);
        this.$set(this.newWidget, 'config', {});
      } else {
        this.$set(this.newWidget, 'type', this.selected);
        this.$set(this.newWidget, 'title', this.selected.name);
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
      const winWidth =  window.innerWidth - (this.editmode ? 200 : 0);

      if (winWidth / this.ratio < (winHeight - 40)) {
        var height = (winWidth / this.ratio) - 45;
        var width = height * this.ratio;
        this.width = width;
        this.height = height;
      } else {
        var width = (winHeight * this.ratio) - (this.isFullscreen ? 0 : 150);
        var height = width / this.ratio;
        this.width = width;
        this.height = height;
      }

      this.$nextTick(() => {
        this.scale = this.$refs.dashLayout.clientWidth / 1000;
      })
    },
    // setFontSize(size) {
    //   const fontSize = (this.scale / 900) * size + 'rem !important';
    //   return `font-size: ${fontSize};`
    // }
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
