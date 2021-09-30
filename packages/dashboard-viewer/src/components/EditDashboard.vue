<template>
  <v-app v-if="!dashboardLoading">
    <v-app-bar
      app
      flat
      v-if="!isTV && !isFullscreen"
      :color="$vuetify.theme.dark ? '#121212' : 'grey lighten-5'"
      style="z-index: 99"
    >
      <img
        :src="`/assets/logo/${logoName}.png`"
        contain
        :alt="altText"
        :height="logoSize"
      />
      <v-toolbar-title
        v-if="$vuetify.breakpoint.smAndUp"
        :class="
          $vuetify.breakpoint.mdAndUp
            ? 'headline font-weight-medium ml-4'
            : 'title pl-0'
        "
      >
        {{ dashboardTitle ? dashboardTitle : 'Untitled' }}
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-dialog width="500" v-model="roleform" v-if="widgetLength > 1 && editmode">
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
            Update
          </v-btn>
        </template>
        <v-card>
          <v-form
            ref="form"
            v-model="valid"
            lazy-validation
          >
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
            <v-radio-group
              v-model="saveFor"
              row
            >
              <v-radio
                label="Save for all"
                value="all"
              ></v-radio>
              <v-radio
                label="Save for specific roles"
                value="specific"
              ></v-radio>
            </v-radio-group>
          </v-card-text>
          <v-card-text class="pb-0" v-if="saveFor === 'specific'">
            <h3>Select roles</h3>
            <template v-for="role in roles" >
              <v-checkbox
                v-model="selectedRoles"
                :key="role.id"
                :label="role.roleDescription"
                :value="role.roleId"
                hide-details
              ></v-checkbox>
            </template>
          </v-card-text>

          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn
              text
              @click="roleform = false"
              color="blue darken-1"
            >
              Cancel
            </v-btn>
            <v-btn
              color="primary"
              @click="updateDashboardHandle"
              :loading="updating"
              :disabled="!valid"
            >
              Update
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
        :style="`${isMobile ? '' : `height: calc(100vh - ${isFullscreen ? 0 : 64}px`});`"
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
                :theme="theme"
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
                    v-if="Object.keys(selected).length !== 0"
                  >
                    <component
                      :is="widgetOptions"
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
              :theme="theme"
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
            :theme="theme"
          />
        </template>
      </v-container>
    </v-main>
  </v-app>
  <dashboard-loading v-else/>
</template>

<script>
import {
  mapMutations,
  mapGetters,
  mapState,
  mapActions,
} from 'vuex';
import WidgetChooser from '@/components/custom-dashboard/WidgetChooser.vue';
import DashboardLayout from '@/components/custom-dashboard/DashboardLayout.vue';
import DashboardCreatorLayout from '@/components/custom-dashboard/DashboardCreatorLayout.vue';
import DashboardLoading from '@/components/DashboardLoading.vue';

export default {
  name: 'EditDashboard',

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
      widgets: [],
      selected: {},
      ratio: 16 / 9,
      dialog: false,
      saveFor: 'all',
      editmode: true,
      updating: false,
      roleform: false,
      selectedRoles: [],
      dashboardTitle: '',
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
        type: '',
        title: '',
        config: {},
        available: true,
      },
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
      dashboardId: null,
      titlesForValidation: [],
      dashboardLoading: false,
    };
  },

  computed: {
    ...mapState('helper', ['isFullscreen']),
    ...mapState('user', ['mySolutions', 'roles']),
    ...mapGetters('helper', ['primaryLogo', 'primaryText', 'isTV']),
    logoName() {
      return this.$vuetify.theme.dark
        ? `${this.primaryLogo.name}-dark`
        : `${this.primaryLogo.name}-light`;
    },
    logoSize() {
      return this.primaryLogo.size;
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
        v => !this.titlesForValidation.includes(this.toKebabCase(v)) || 'Dashboard title already exists.',
      ];
    },
  },

  async created() {
    this.dashboardLoading = true;
    if (!this.mySolutions.length) {
      await this.getMySolutions();
    }
    await this.getDashboardHandle();
    await this.getUserRoles();
    this.dashboardLoading = false;
  },

  watch: {
    isFullscreen() {
      this.onResize();
    },
  },

  methods: {
    ...mapMutations('helper', ['setIsFullscreen', 'setAlert']),
    ...mapActions('dashboard', ['updateDashboard', 'getDashboard']),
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
        type: '',
        title: '',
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
