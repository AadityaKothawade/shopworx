<template>
  <v-container fluid>
    <portal to="app-header">
      <span class="d-flex align-center">
        <v-btn
          small
          color="primary"
          class="text-none"
          @click="openAddDialog"
        >
          <v-icon left small>mdi-plus</v-icon>
          {{ $t('dashboards.addDashboard') }}
        </v-btn>
        <v-btn
          small
          outlined
          color="primary"
          class="text-none ml-2"
          @click="fetchDashboards"
        >
          <v-icon small left>mdi-refresh</v-icon>
          {{ $t('dashboards.refresh') }}
        </v-btn>
      </span>
    </portal>
    <v-progress-circular
      indeterminate
      v-if="loading"
      class="mt-4"
    ></v-progress-circular>
    <v-card flat v-else>
      <v-card-text class="pa-4">
        <v-text-field
          dense
          rounded
          outlined
          single-line
          hide-details
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          :label="$t('dashboards.filterTitle')"
          class="mb-4"
        ></v-text-field>
        <v-data-table
          item-key="id"
          :search="search"
          :items="dashboards"
          :headers="headers"
          disable-pagination
          hide-default-footer
          class="transparent"
        >
          <template v-slot:[`item.webAppName`]="{ item }">
            <div class="font-weight-medium">{{ item.webAppName || '-' }}</div>
          </template>
          <template v-slot:[`item.webAppDescription`]="{ item }">
            <div>{{ item.webAppDescription || '-' }}</div>
          </template>
          <template v-slot:[`item.webAppLink`]="{ item }">
            <div class="caption">{{ item.webAppLink || '-' }}</div>
          </template>
          <template v-slot:[`item.iconURL`]="{ item }">
            <v-avatar size="32" color="grey lighten-2">
              <!-- If iconURL starts with $, it's an icon reference - use v-icon -->
              <v-icon
                v-if="isIconReference(item.iconURL)"
                color="primary"
                v-text="item.iconURL"
              ></v-icon>
              <!-- Otherwise, treat it as an image URL -->
              <img
                v-else-if="getIconUrl(item.iconURL) && !isImageFailed(item.id)"
                :src="getIconUrl(item.iconURL)"
                :alt="item.webAppName"
                @error="() => handleImageError(item.id)"
                style="object-fit: cover; width: 100%; height: 100%;"
              />
              <!-- Fallback icon if no iconURL or image failed -->
              <v-icon v-else color="grey darken-1">mdi-view-dashboard-outline</v-icon>
            </v-avatar>
          </template>
          <template v-slot:[`item.actions`]="{ item }">
            <v-btn
              icon
              small
              color="primary"
              @click="openEditDialog(item)"
              class="mr-2"
            >
              <v-icon small>mdi-pencil</v-icon>
            </v-btn>
            <v-btn
              icon
              small
              color="error"
              @click="handleDelete(item.id)"
            >
              <v-icon small>mdi-delete</v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <dashboard-dialog
      v-model="dialog"
      :dashboard="selectedDashboard"
      @saved="onSaved"
    />
  </v-container>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import DashboardDialog from '../components/DashboardDialog.vue';

export default {
  name: 'Dashboards',
  components: {
    DashboardDialog,
  },
  data() {
    return {
      search: null,
      loading: false,
      dialog: false,
      selectedDashboard: null,
      failedImages: new Set(), // Track images that failed to load
      headers: [
        {
          text: this.$t('dashboards.dashboardName'),
          align: 'start',
          sortable: true,
          value: 'webAppName',
        },
        {
          text: this.$t('dashboards.description'),
          align: 'start',
          sortable: true,
          value: 'webAppDescription',
        },
        {
          text: this.$t('dashboards.link'),
          align: 'start',
          sortable: true,
          value: 'webAppLink',
        },
        {
          text: this.$t('dashboards.icon'),
          align: 'start',
          sortable: false,
          value: 'iconURL',
        },
        {
          text: this.$t('dashboards.actions'),
          align: 'start',
          sortable: false,
          value: 'actions',
        },
      ],
    };
  },
  computed: {
    ...mapState('dashboards', ['dashboards', 'loading: storeLoading']),
  },
  async created() {
    await this.fetchDashboards();
  },
  methods: {
    ...mapActions('dashboards', [
      'getAllDashboards',
      'deleteDashboard',
    ]),
    async fetchDashboards() {
      this.loading = true;
      this.failedImages.clear(); // Reset failed images when fetching new data
      await this.getAllDashboards();
      this.loading = false;
    },
    openAddDialog() {
      this.selectedDashboard = null;
      this.dialog = true;
    },
    openEditDialog(dashboard) {
      this.selectedDashboard = { ...dashboard };
      this.dialog = true;
    },
    async onSaved() {
      this.dialog = false;
      this.selectedDashboard = null;
      await this.fetchDashboards();
    },
    async handleDelete(dashboardId) {
      if (await this.$root.$confirm.open(
        this.$t('dashboards.deleteDashboard'),
        this.$t('dashboards.deleteConfirm'),
      )) {
        await this.deleteDashboard(dashboardId);
        await this.fetchDashboards();
      }
    },
    getStatusColor(status) {
      const colors = {
        ACTIVE: 'success',
        INACTIVE: 'error',
      };
      return colors[status] || 'grey';
    },
    isIconReference(iconURL) {
      // Icon references start with $ (e.g., $home, $productionPlanning)
      return iconURL && iconURL.startsWith('$');
    },
    getIconUrl(iconURL) {
      if (!iconURL) return null;

      // Don't process icon references (starting with $)
      if (this.isIconReference(iconURL)) {
        return null;
      }

      // If it's already an absolute URL (http:// or https://), use it as-is
      if (iconURL.startsWith('http://') || iconURL.startsWith('https://')) {
        return iconURL;
      }

      // If it's a relative path starting with /, use it as-is
      if (iconURL.startsWith('/')) {
        // If it doesn't start with /server, add it
        if (!iconURL.startsWith('/server')) {
          return `/server${iconURL}`;
        }
        return iconURL;
      }

      // If it's a relative path without /, add /server/
      return `/server/${iconURL}`;
    },
    isImageFailed(dashboardId) {
      return this.failedImages.has(dashboardId);
    },
    handleImageError(dashboardId) {
      // Mark this image as failed
      this.failedImages.add(dashboardId);
      this.$forceUpdate(); // Force re-render to show fallback icon
    },
  },
};
</script>
