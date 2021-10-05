<template>
  <v-app v-if="!dashboardLoading">
    <v-app-bar
      app
      flat
      style="z-index: 99"
      v-if="!isTV && !isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
    >
      <img
        contain
        :alt="altText"
        :height="logoSize"
        :src="`/assets/logo/${logoName}.png`"
      />
      <v-toolbar-title
        v-if="$vuetify.breakpoint.smAndUp"
        :class="
          $vuetify.breakpoint.mdAndUp
            ? 'headline font-weight-medium ml-4'
            : 'title pl-0'
        "
      >
        {{ dashboardTitle ? dashboardTitle : "Untitled" }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-dialog
        width="500"
        v-model="roleform"
        v-if="widgetLength > 1 && editmode"
      >
        <template v-slot:activator="{ on, attrs }">
          <v-btn
            small
            outlined
            v-on="on"
            v-bind="attrs"
            color="primary"
            class="text-none mr-2"
          >
            <v-icon left>mdi-content-save</v-icon>
            {{ $route.params.id ? "Update" : "Save" }}
          </v-btn>
        </template>
        <v-card>
          <v-form ref="form" v-model="valid">
            <v-card-title>
              <span class="headline">Dashboard information</span>
            </v-card-title>
            <v-card-text class="pb-0">
              <v-text-field
                label="Dashboard title"
                v-model="dashboardTitle"
                :rules="titleValidationRules"
                required
              ></v-text-field>
            </v-card-text>

            <v-card-text class="pb-0">
              <v-radio-group row v-model="saveFor">
                <v-radio value="all" label="Save for all"></v-radio>
                <v-radio
                  value="specific"
                  label="Save for specific roles"
                ></v-radio>
              </v-radio-group>
            </v-card-text>
            <v-card-text class="pb-0" v-if="saveFor === 'specific'">
              <div class="d-flex align-end">
                <h3>Select role</h3>
                <span
                  class="text-caption blue-grey--text lighten-2 ml-2"
                  v-if="!validateSaveButton"
                >
                  (Select at least one role)
                </span>
              </div>
              <template v-for="role in roles">
                <v-checkbox
                  :key="role.id"
                  :value="role.roleId"
                  v-model="selectedRoles"
                  :label="role.roleDescription"
                  hide-details
                ></v-checkbox>
              </template>
            </v-card-text>

            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn text @click="roleform = false" color="blue darken-1">
                Cancel
              </v-btn>
              <v-btn
                color="primary"
                :disabled="!valid"
                :loading="updating"
                v-if="$route.params.id"
                @click="updateDashboardHandle"
              >
                Update
              </v-btn>
              <v-btn
                color="primary"
                :loading="saving"
                @click="saveDashboard"
                :disabled="!valid || !validateSaveButton"
                v-else
              >
                Save
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>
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
        @click="editMode"
        class="text-none mr-2"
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
        :style="isMobile ? '' : `height: calc(100vh - ${isFullscreen ? 0 : 64}px);`"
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
                :theme="theme"
                :layout="layout"
                :widgets="widgets"
                @edit="editWidget"
                :dragging="dragging"
                @duplicate="duplicate"
                @updateConfig="updateConfig"
              />
            </div>
          </div>

          <div class="widget-chooser">
            <v-dialog width="500" v-model="dialog" persistent>
              <template v-slot:activator="{ on, attrs }">
                <v-btn block v-on="on" v-bind="attrs" color="primary">
                  Add new widget
                </v-btn>
              </template>
              <v-card>
                <v-card-title class="d-flex justify-space-between">
                  <h1 class="headline">Add widget</h1>
                  <v-btn icon @click="closeForm">
                    <v-icon>mdi-close</v-icon>
                  </v-btn>
                </v-card-title>

                <v-card-text class="pb-0">
                  <v-form ref="widgetform" v-model="validWidgetForm">
                    <v-select
                      item-text="name"
                      item-value="value"
                      label="Widget type"
                      v-model="selected"
                      :rules="[() => !!selected.name || 'Widget type is required']"
                      :items="widgetTypes"
                      @change="onTypeSelect"
                      return-object
                      required
                      v-if="!isFooterWidget"
                    ></v-select>

                    <v-text-field
                      label="Title"
                      v-model="newWidget.title"
                      :rules="[() => !!newWidget.title || 'Widget title is required']"
                      required
                    ></v-text-field>

                    <template v-if="Object.keys(selected).length !== 0">
                      <component
                        :is="widgetOptions"
                        :key="selected.value"
                        :data="newWidget.config"
                        @getData="setConfigData"
                        @resetValidation="resetValidation"
                        v-if="selected != {}"
                      />
                    </template>
                  </v-form>
                </v-card-text>

                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn text @click="closeForm" color="blue darken-1">
                    Close
                  </v-btn>
                  <v-btn
                    text
                    color="blue darken-1"
                    @click="updateWidget"
                    :disabled="!validWidgetForm"
                    v-if="newWidget.edit"
                  >
                    Update
                  </v-btn>
                  <v-btn
                    text
                    @click="addWidget"
                    color="blue darken-1"
                    :disabled="!validWidgetForm"
                    v-else
                  >
                    Add
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
            <widget-chooser
              :theme="theme"
              :widgets="widgets"
              :dragging="dragging"
              @delete-widget="deleteWidget"
            />
          </div>
        </div>
        <template v-else>
          <dashboard-layout
            :theme="theme"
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
  <dashboard-loading v-else />
</template>

<script>
import {
  mapState,
  mapGetters,
  mapActions,
  mapMutations,
} from 'vuex';
import WidgetChooser from '@/components/custom-dashboard/WidgetChooser.vue';
import DashboardLayout from '@/components/custom-dashboard/DashboardLayout.vue';
import DashboardCreatorLayout from '@/components/custom-dashboard/DashboardCreatorLayout.vue';
import DashboardLoading from '@/components/DashboardLoading.vue';

export default {
  name: 'NewDashboard',

  components: {
    WidgetChooser,
    DashboardLayout,
    DashboardLoading,
    DashboardCreatorLayout,
  },

  inject: ['theme'],

  data() {
    return {
      scale: 0,
      width: 100,
      height: 100,
      valid: true,
      selected: {},
      ratio: 16 / 9,
      saving: false,
      updating: false,
      dialog: false,
      editmode: true,
      saveFor: 'all',
      roleform: false,
      selectedRoles: [],
      indexOfEditing: null,
      isFooterWidget: false,
      validWidgetForm: false,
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
        type: '',
        title: '',
        config: {},
        available: true,
      },
      dashboardTitle: '',
      widgets: [
        {
          x: 0,
          y: 14,
          w: 12,
          h: 2,
          config: {
            showShift: true,
            showDate: false,
            showTime: false,
          },
          available: false,
          title: 'New dashboard',
          type: {
            name: 'Footer',
            value: 'Footer',
          },
        },
      ],
      widgetTypes: [
        {
          name: 'Text',
          value: 'Text',
        },
        {
          name: 'Clock',
          value: 'Clock',
        },
        {
          name: 'Footer',
          value: 'Footer',
        },
        {
          name: 'Machine Production',
          value: 'MachineProduction',
        },
        /* {
          name: 'Machine OEE',
          value: 'MachineOEE',
        }, */
        {
          name: 'Machine Downtime',
          value: 'MachineDowntime',
        },
        {
          name: 'Machine Quality',
          value: 'MachineQuality',
        },
        {
          name: 'Process Parameter',
          value: 'MachineProcessParameter',
        },
      ],
      titlesForValidation: [],
      dashboardLoading: false,
    };
  },
  computed: {
    ...mapState('helper', ['isFullscreen']),
    ...mapState('user', ['mySolutions', 'roles', 'me']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    logoSize() {
      return this.primaryLogo.size;
    },
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    altText() {
      return `${this.primaryLogo.name} logo`;
    },
    widgetLength() {
      return this.widgets.filter((widget) => widget.available === false).length;
    },
    isMobile() {
      return this.$vuetify.breakpoint.smAndDown;
    },
    widgetOptions() {
      if (this.selected.value) {
        // eslint-disable-next-line
        return () => import('@/components/custom-dashboard/options/' + this.selected.value + 'WidgetOptions.vue');
      }
      return '';
    },
    titleValidationRules() {
      return [
        // eslint-disable-next-line
        v => !!v || 'Title is required',
        // eslint-disable-next-line
        v => /^[^-\s][a-zA-Z0-9_\s-]+$/.test(v) || 'Enter valid title',
        // eslint-disable-next-line
        v => !this.titlesForValidation.includes(this.toKebabCase(v)) || 'Dashboard title already exists.',
      ];
    },
    validateSaveButton() {
      if (this.saveFor === 'all') {
        return true;
      }
      if (this.saveFor === 'specific' && this.selectedRoles.length > 0) {
        return true;
      }
      return false;
    },
  },
  async created() {
    this.dashboardLoading = true;
    if (!this.mySolutions.length) {
      await this.getMySolutions();
    }
    if (!this.roles.length) {
      await this.getUserRoles();
    }
    if (this.$route.params.id) {
      await this.getDashboardHandle();
    }
    this.setTitlesForValidation();
    this.dashboardLoading = false;
  },
  watch: {
    isFullscreen() {
      this.onResize();
    },
  },
  methods: {
    ...mapMutations('helper', ['setIsFullscreen', 'setAlert']),
    ...mapActions('dashboard', ['createNewDashboard', 'updateDashboard', 'getDashboard']),
    ...mapActions('user', ['getMySolutions', 'getUserRoles']),

    async getDashboardHandle() {
      let details = [];
      this.mySolutions.forEach((sol) => {
        details = sol.modules.find(({ moduleName }) => moduleName === 'dashboards').details;
      });

      const dash = details.find(
        ({ webAppDescription }) => this.toKebabCase(webAppDescription) === this.$route.params.id,
      );

      const response = await this.getDashboard(dash.id);
      this.dashboardId = dash.id;

      if (response) {
        const dashboard = JSON.parse(response.defaultSchema);
        this.dashboardTitle = dashboard.title;
        this.widgets = dashboard.widgets;
      }
      // eslint-disable-next-line
      const titles = details.map(a => this.toKebabCase(a.webAppDescription));
      const index = titles.indexOf(this.toKebabCase(this.dashboardTitle));

      if (index > -1) {
        titles.splice(index, 1);
      }

      this.titlesForValidation = titles;
    },

    async saveDashboard() {
      this.saving = true;
      const schema = { title: this.dashboardTitle, widgets: this.widgets };
      let moduleId = '';
      let roleIds = this.roles.map((role) => role.roleId);

      this.mySolutions.forEach((sol) => {
        moduleId = sol.modules.find(({ moduleName }) => moduleName === 'dashboards').id;
      });

      if (this.saveFor === 'specific') {
        roleIds = this.selectedRoles;
      }

      const dashboardPayload = {
        webAppName: this.toCamelCase(this.dashboardTitle),
        webAppDescription: this.dashboardTitle,
        iconURL: '$customDashboard',
        webAppLink: `/dashboards/#/custom/${this.toKebabCase(this.dashboardTitle)}`,
        defaultSchema: JSON.stringify(schema),
        moduleId,
      };

      const response = await this.createNewDashboard({ dashboardPayload, roleIds });
      this.saving = false;
      if (response) {
        this.$router.push({ name: 'home' });
        this.setAlert({
          show: true,
          type: 'success',
          message: 'DASHBOARD_CREATED',
        });
      }
      this.roleform = false;
    },

    async updateDashboardHandle() {
      this.updating = true;
      const schema = { title: this.dashboardTitle, widgets: this.widgets };
      let moduleId = '';
      // TODO: Update role id when update dashboard.
      // let roleIds = this.roles.map((role) => role.roleId);

      this.mySolutions.forEach((sol) => {
        moduleId = sol.modules.find(({ moduleName }) => moduleName === 'dashboards').id;
      });

      // if (this.saveFor === 'specific') {
      //   roleIds = this.selectedRoles;
      // }

      const dashboardPayload = {
        webAppName: this.toCamelCase(this.dashboardTitle),
        webAppDescription: this.dashboardTitle,
        iconURL: '$customDashboard',
        webAppLink: `/dashboards/#/custom/${this.toKebabCase(this.dashboardTitle)}`,
        defaultSchema: JSON.stringify(schema),
        moduleId,
      };

      const webAppId = this.dashboardId;
      const response = await this.updateDashboard({ dashboardPayload, webAppId });

      this.updating = false;
      this.roleform = false;
      if (response.errors) {
        this.setAlert({
          show: true,
          type: 'error',
          message: response.errors.errorCode,
        });
      } else {
        this.$router.push({ name: 'home' });
        this.setAlert({
          show: true,
          type: 'success',
          message: 'DASHBOARD_UPDATED',
        });
      }
    },

    toCamelCase(str) {
      return str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
    },

    toKebabCase(str) {
      return str.split(/[_\s]/).join('-').toLowerCase();
    },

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
      this.$refs.widgetform.resetValidation();
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: '',
        title: '',
        config: {},
        available: true,
      };
      this.selected = {};
    },

    editWidget(value) {
      this.indexOfEditing = this.widgets.indexOf(value);
      if (value.type.value === 'footer-widget') {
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
        type: '',
        title: '',
        available: true,
      };
      this.selected = {};
    },

    duplicate(value) {
      const widget = { ...value };
      widget.available = true;
      widget.title = `Copy of ${widget.title}`;
      this.widgets.push(widget);
    },

    updateConfig(value) {
      const indexOfEditing = this.widgets.indexOf(value.widget);
      const widget = this.widgets[indexOfEditing];
      widget.config.time = value.config.time;
      widget.config.selected = value.config.selected;
      this.$set(this.widgets, indexOfEditing, widget);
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
      this.$refs.widgetform.reset();
      this.isFooterWidget = false;
      this.newWidget = {
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        type: '',
        title: '',
        config: {},
        available: true,
      };
      this.selected = {};
    },

    resetValidation() {
      this.$refs.widgetform.resetValidation();
    },

    deleteWidget(index) {
      this.widgets.splice(index, 1);
    },

    onResize() {
      const winHeight = window.innerHeight;
      const winWidth = window.innerWidth - (this.editmode ? 200 : 0);

      if (winWidth / this.ratio < winHeight - 40) {
        const height = winWidth / this.ratio - 45;
        const width = height * this.ratio;
        this.width = width;
        this.height = height;
      } else {
        const width = winHeight * this.ratio - (this.isFullscreen ? 0 : 150);
        const height = width / this.ratio;
        this.width = width;
        this.height = height;
      }

      this.$nextTick(() => {
        this.scale = this.width / 1100;
      });
    },
    setTitlesForValidation() {
      let details = [];

      this.mySolutions.forEach((sol) => {
        details = sol.modules.find(({ moduleName }) => moduleName === 'dashboards').details;
      });

      // eslint-disable-next-line
      const titles = details.map(a => this.toKebabCase(a.webAppDescription));
      const index = titles.indexOf(this.toKebabCase(this.dashboardTitle));

      if (index > -1) {
        titles.splice(index, 1);
      }

      this.titlesForValidation = titles;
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
