<template>
  <v-app>
    <!-- Navigation Drawer -->
    <v-navigation-drawer
      v-model="drawer"
      app
      clipped
      :mini-variant="miniVariant"
      :width="navigationWidth"
    >
      <!-- User Info Section -->
      <v-list-item class="px-2">
        <v-list-item-avatar>
          <v-icon large color="primary">mdi-account-circle</v-icon>
        </v-list-item-avatar>
        <v-list-item-content v-if="!miniVariant">
          <v-list-item-title class="text-h6">{{ currentUser.name }}</v-list-item-title>
          <v-list-item-subtitle>{{ currentUser.role }}</v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>

      <v-divider />

      <!-- Navigation Menu -->
      <v-list nav dense>
        <v-list-item
          v-for="item in navigationItems"
          :key="item.title"
          :to="item.to"
          router
          exact
        >
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>{{ item.title }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>

      <template #append v-if="!miniVariant">
        <div class="pa-2">
          <v-btn
            block
            color="primary"
            @click="toggleMiniVariant"
          >
            <v-icon left>mdi-arrow-collapse-left</v-icon>
            Collapse
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- App Bar -->
    <v-app-bar
      app
      clipped-left
      color="primary"
      dark
      elevation="2"
    >
      <!-- Menu Toggle -->
      <v-app-bar-nav-icon @click="drawer = !drawer" />

      <!-- Mini Variant Toggle -->
      <v-btn
        v-if="drawer && miniVariant"
        icon
        @click="toggleMiniVariant"
      >
        <v-icon>mdi-arrow-expand-right</v-icon>
      </v-btn>

      <!-- App Title -->
      <v-toolbar-title class="text-h5 font-weight-bold">
        <v-icon left large>mdi-lightning-bolt</v-icon>
        Billing Management System
      </v-toolbar-title>

      <v-spacer />

      <!-- Current Page Breadcrumb -->
      <v-breadcrumbs
        v-if="breadcrumbs.length > 0"
        :items="breadcrumbs"
        class="hidden-sm-and-down"
        dark
      >
        <template #item="{ item }">
          <v-breadcrumbs-item
            :to="item.to"
            :disabled="item.disabled"
            class="white--text"
          >
            {{ item.text }}
          </v-breadcrumbs-item>
        </template>
      </v-breadcrumbs>

      <!-- Action Buttons -->
      <v-btn
        icon
        @click="refreshData"
        :loading="refreshing"
      >
        <v-icon>mdi-refresh</v-icon>
      </v-btn>

      <!-- User Menu -->
      <v-menu
        offset-y
        left
      >
        <template #activator="{ on, attrs }">
          <v-btn
            icon
            v-bind="attrs"
            v-on="on"
          >
            <v-icon>mdi-account</v-icon>
          </v-btn>
        </template>

        <v-card min-width="200">
          <v-list dense>
            <v-list-item>
              <v-list-item-content>
                <v-list-item-title>{{ currentUser.name }}</v-list-item-title>
                <v-list-item-subtitle>{{ currentUser.email }}</v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>

            <v-divider />

            <v-list-item @click="showSettings">
              <v-list-item-icon>
                <v-icon>mdi-cog</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Settings</v-list-item-title>
              </v-list-item-content>
            </v-list-item>

            <v-list-item @click="showHelp">
              <v-list-item-icon>
                <v-icon>mdi-help-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>Help</v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list>
        </v-card>
      </v-menu>
    </v-app-bar>

    <!-- Main Content -->
    <v-main>
      <v-container fluid class="pa-4">
        <!-- Loading Overlay -->
        <v-overlay :value="globalLoading">
          <v-progress-circular
            indeterminate
            size="64"
            color="primary"
          />
        </v-overlay>

        <!-- Router View -->
        <router-view @show-message="showMessage" />
      </v-container>
    </v-main>

    <!-- Footer -->
    <v-footer
      app
      color="grey lighten-4"
      class="text-center"
    >
      <div class="flex-grow-1">
        <div class="text-body-2">
          <strong>Billing Management System</strong> v{{ appVersion }}
        </div>
        <div class="text-caption grey--text">
          © {{ currentYear }} ShopWorx Integration.
        </div>
      </div>
    </v-footer>

    <!-- Global Snackbar -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="snackbar.timeout"
      :multi-line="snackbar.multiLine"
      top
      right
    >
      {{ snackbar.message }}
      <template #action="{ attrs }">
        <v-btn
          text
          v-bind="attrs"
          @click="snackbar.show = false"
        >
          Close
        </v-btn>
      </template>
    </v-snackbar>

    <!-- Settings Dialog -->
    <v-dialog
      v-model="settingsDialog"
      max-width="600"
    >
      <v-card>
        <v-card-title>
          <v-icon left>mdi-cog</v-icon>
          Application Settings
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-switch
                v-model="settings.darkMode"
                label="Dark Mode"
                @change="toggleDarkMode"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="settings.compactMode"
                label="Compact Mode"
                @change="toggleCompactMode"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="settings.itemsPerPage"
                :items="itemsPerPageOptions"
                label="Items per page"
                @change="updateItemsPerPage"
              />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            text
            @click="settingsDialog = false"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Help Dialog -->
    <v-dialog
      v-model="helpDialog"
      max-width="800"
    >
      <v-card>
        <v-card-title>
          <v-icon left>mdi-help-circle</v-icon>
          Help & Support
        </v-card-title>

        <v-card-text>
          <v-expansion-panels>
            <v-expansion-panel>
              <v-expansion-panel-header>Getting Started</v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>Welcome to the Billing Management System! This application helps you:</p>
                <ul>
                  <li>Manage electricity billing rates</li>
                  <li>Calculate electricity bills based on consumption data</li>
                  <li>Track DG (Diesel Generator) billing and efficiency metrics</li>
                  <li>Compare calculated vs actual amounts</li>
                  <li>Track billing history and variance analysis</li>
                </ul>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel>
              <v-expansion-panel-header>Navigation</v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>Use the navigation menu to access different sections:</p>
                <ul>
                  <li><strong>Dashboard:</strong> Overview of recent activity</li>
                  <li><strong>Master Data:</strong> Manage billing rates</li>
                  <li><strong>Electricity Billing Entry:</strong> Create new electricity bills</li>
                  <li><strong>Electricity Billing History:</strong> View past electricity records</li>
                  <li><strong>DG Billing Entry:</strong> Create new DG billing records</li>
                  <li><strong>DG Billing History:</strong> View past DG records and efficiency metrics</li>
                </ul>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel>
              <v-expansion-panel-header>Support</v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>For technical support, please contact:</p>
                <ul>
                  <li>Email: support@shopworx.com</li>
                  <li>Phone: +255 123 456 789</li>
                  <li>Documentation: Available in the system</li>
                </ul>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn
            text
            @click="helpDialog = false"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
  name: 'App',

  data() {
    return {
      drawer: true,
      miniVariant: false,
      refreshing: false,
      settingsDialog: false,
      helpDialog: false,
      appVersion: '1.0.0',
      currentUser: {
        name: 'Billing Operator',
        email: 'operator@shopworx.com',
        role: 'Billing Administrator',
      },
      settings: {
        darkMode: false,
        compactMode: false,
        itemsPerPage: 25,
      },
      itemsPerPageOptions: [10, 25, 50, 100],
      snackbar: {
        show: false,
        message: '',
        color: 'success',
        timeout: 5000,
        multiLine: false,
      },
      navigationItems: [
        {
          title: 'Dashboard',
          icon: 'mdi-view-dashboard',
          to: '/',
        },
        {
          title: 'Master Data',
          icon: 'mdi-database',
          to: '/master-data',
        },
        {
          title: 'Electricity Billing Entry',
          icon: 'mdi-calculator',
          to: '/billing-entry',
        },
        {
          title: 'Electricity Billing History',
          icon: 'mdi-history',
          to: '/billing-history',
        },
        {
          title: 'DG Billing Entry',
          icon: 'mdi-engine',
          to: '/dg-billing-entry',
        },
        {
          title: 'DG Billing History',
          icon: 'mdi-engine-outline',
          to: '/dg-billing-history',
        },
      ],
    };
  },

  computed: {
    ...mapGetters('billing', ['loading']),

    globalLoading() {
      return this.loading || this.refreshing;
    },

    navigationWidth() {
      return this.miniVariant ? 56 : 256;
    },

    currentYear() {
      return new Date().getFullYear();
    },

    breadcrumbs() {
      const route = this.$route;
      const breadcrumbs = [];

      // Generate breadcrumbs based on current route
      if (route.path === '/') {
        breadcrumbs.push({ text: 'Dashboard', to: '/', disabled: true });
      } else if (route.path === '/master-data') {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'Master Data', to: '/master-data', disabled: true });
      } else if (route.path === '/billing-entry') {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'Electricity Billing Entry', to: '/billing-entry', disabled: true });
      } else if (route.path === '/billing-history') {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'Electricity Billing History', to: '/billing-history', disabled: true });
      } else if (route.path.startsWith('/billing-history/')) {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'Electricity Billing History', to: '/billing-history' });
        breadcrumbs.push({ text: 'Record Details', disabled: true });
      } else if (route.path === '/dg-billing-entry') {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'DG Billing Entry', to: '/dg-billing-entry', disabled: true });
      } else if (route.path === '/dg-billing-history') {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'DG Billing History', to: '/dg-billing-history', disabled: true });
      } else if (route.path.startsWith('/dg-billing-history/')) {
        breadcrumbs.push({ text: 'Dashboard', to: '/' });
        breadcrumbs.push({ text: 'DG Billing History', to: '/dg-billing-history' });
        breadcrumbs.push({ text: 'DG Record Details', disabled: true });
      }

      return breadcrumbs;
    },
  },

  created() {
    // Load user settings from localStorage
    this.loadSettings();

    // Apply initial theme
    this.$vuetify.theme.dark = this.settings.darkMode;
  },

  methods: {
    toggleMiniVariant() {
      this.miniVariant = !this.miniVariant;
      this.saveSettings();
    },

    async refreshData() {
      this.refreshing = true;
      try {
        // Refresh data based on current route
        if (this.$store.hasModule('billing')) {
          await this.$store.dispatch('billing/fetchBillingRecords');
        }
        if (this.$store.hasModule('rateMaster')) {
          await this.$store.dispatch('rateMaster/fetchRates');
        }

        this.showMessage({
          type: 'success',
          message: 'Data refreshed successfully',
        });
      } catch (error) {
        console.error('Error refreshing data:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to refresh data',
        });
      } finally {
        this.refreshing = false;
      }
    },

    showSettings() {
      this.settingsDialog = true;
    },

    showHelp() {
      this.helpDialog = true;
    },

    toggleDarkMode() {
      this.$vuetify.theme.dark = this.settings.darkMode;
      this.saveSettings();
    },

    toggleCompactMode() {
      // This would apply compact styling
      this.saveSettings();
    },

    updateItemsPerPage() {
      this.saveSettings();
    },

    loadSettings() {
      const savedSettings = localStorage.getItem('app_settings');
      if (savedSettings) {
        this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
      }
    },

    saveSettings() {
      localStorage.setItem('app_settings', JSON.stringify(this.settings));
    },

    showMessage({ type, message, multiLine = false }) {
      this.snackbar = {
        show: true,
        message,
        color: type === 'error' ? 'error' : type === 'warning' ? 'warning' : type === 'info' ? 'info' : 'success',
        timeout: type === 'error' ? 8000 : 5000,
        multiLine,
      };
    },
  },
};
</script>

<style scoped>
.v-navigation-drawer {
  z-index: 6;
}

.v-app-bar {
  z-index: 7;
}
</style>
