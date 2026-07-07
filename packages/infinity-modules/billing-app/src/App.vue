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
          :key="item.titleKey"
          :to="item.to"
          router
          exact
        >
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title>{{ $t(item.titleKey) }}</v-list-item-title>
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
            {{ $t('billing.actions.collapse') }}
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
        {{ $t('billing.app.title') }}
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
                <v-list-item-title>{{ $t('billing.settings.settings') }}</v-list-item-title>
              </v-list-item-content>
            </v-list-item>

            <v-list-item @click="showHelp">
              <v-list-item-icon>
                <v-icon>mdi-help-circle</v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title>{{ $t('billing.help.title') }}</v-list-item-title>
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
          <strong>{{ $t('billing.app.version', { version: appVersion }) }}</strong>
        </div>
        <div class="text-caption grey--text">
          {{ $t('billing.app.copyright', { year: currentYear }) }}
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
          {{ $t('billing.actions.close') }}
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
          {{ $t('billing.settings.title') }}
        </v-card-title>

        <v-card-text>
          <v-row>
            <v-col cols="12">
              <v-switch
                v-model="settings.darkMode"
                :label="$t('billing.settings.darkMode')"
                @change="toggleDarkMode"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="settings.compactMode"
                :label="$t('billing.settings.compactMode')"
                @change="toggleCompactMode"
              />
            </v-col>

            <v-col cols="12">
              <v-select
                v-model="settings.itemsPerPage"
                :items="itemsPerPageOptions"
                :label="$t('billing.settings.itemsPerPage')"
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
            {{ $t('billing.actions.close') }}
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
          {{ $t('billing.help.title') }}
        </v-card-title>

        <v-card-text>
          <v-expansion-panels>
            <v-expansion-panel>
              <v-expansion-panel-header>
                {{ $t('billing.help.gettingStarted') }}
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>{{ $t('billing.help.welcome') }}</p>
                <ul>
                  <li>{{ $t('billing.help.manageRates') }}</li>
                  <li>{{ $t('billing.help.calculateBills') }}</li>
                  <li>{{ $t('billing.help.trackDgBilling') }}</li>
                  <li>{{ $t('billing.help.compareAmounts') }}</li>
                  <li>{{ $t('billing.help.trackHistory') }}</li>
                </ul>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel>
              <v-expansion-panel-header>
                {{ $t('billing.help.navigation') }}
              </v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>{{ $t('billing.help.navigationIntro') }}</p>
                <ul>
                  <li>
                    <strong>{{ $t('billing.navigation.dashboard') }}:</strong>
                    {{ $t('billing.help.dashboardDescription') }}
                  </li>
                  <li>
                    <strong>{{ $t('billing.navigation.masterData') }}:</strong>
                    {{ $t('billing.help.masterDataDescription') }}
                  </li>
                  <li>
                    <strong>{{ $t('billing.navigation.electricityBillingEntry') }}:</strong>
                    {{ $t('billing.help.electricityBillingEntryDescription') }}
                  </li>
                  <li>
                    <strong>{{ $t('billing.navigation.electricityBillingHistory') }}:</strong>
                    {{ $t('billing.help.electricityBillingHistoryDescription') }}
                  </li>
                  <li>
                    <strong>{{ $t('billing.navigation.dgBillingEntry') }}:</strong>
                    {{ $t('billing.help.dgBillingEntryDescription') }}
                  </li>
                  <li>
                    <strong>{{ $t('billing.navigation.dgBillingHistory') }}:</strong>
                    {{ $t('billing.help.dgBillingHistoryDescription') }}
                  </li>
                </ul>
              </v-expansion-panel-content>
            </v-expansion-panel>

            <v-expansion-panel>
              <v-expansion-panel-header>{{ $t('billing.help.support') }}</v-expansion-panel-header>
              <v-expansion-panel-content>
                <p>{{ $t('billing.help.supportIntro') }}</p>
                <ul>
                  <li>{{ $t('billing.help.supportEmail') }}</li>
                  <li>{{ $t('billing.help.supportPhone') }}</li>
                  <li>{{ $t('billing.help.documentation') }}</li>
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
            {{ $t('billing.actions.close') }}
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
          titleKey: 'billing.navigation.dashboard',
          icon: 'mdi-view-dashboard',
          to: '/',
        },
        {
          titleKey: 'billing.navigation.masterData',
          icon: 'mdi-database',
          to: '/master-data',
        },
        {
          titleKey: 'billing.navigation.electricityBillingEntry',
          icon: 'mdi-calculator',
          to: '/billing-entry',
        },
        {
          titleKey: 'billing.navigation.electricityBillingHistory',
          icon: 'mdi-history',
          to: '/billing-history',
        },
        {
          titleKey: 'billing.navigation.dgBillingEntry',
          icon: 'mdi-engine',
          to: '/dg-billing-entry',
        },
        {
          titleKey: 'billing.navigation.dgBillingHistory',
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

    currentUser() {
      return {
        name: this.$t('billing.app.operator'),
        email: 'operator@shopworx.com',
        role: this.$t('billing.app.administrator'),
      };
    },

    breadcrumbs() {
      const route = this.$route;
      const breadcrumbs = [];
      const dashboard = this.$t('billing.navigation.dashboard');

      // Generate breadcrumbs based on current route
      if (route.path === '/') {
        breadcrumbs.push({ text: dashboard, to: '/', disabled: true });
      } else if (route.path === '/master-data') {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.masterData'),
          to: '/master-data',
          disabled: true,
        });
      } else if (route.path === '/billing-entry') {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.electricityBillingEntry'),
          to: '/billing-entry',
          disabled: true,
        });
      } else if (route.path === '/billing-history') {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.electricityBillingHistory'),
          to: '/billing-history',
          disabled: true,
        });
      } else if (route.path.startsWith('/billing-history/')) {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.electricityBillingHistory'),
          to: '/billing-history',
        });
        breadcrumbs.push({ text: this.$t('billing.navigation.recordDetails'), disabled: true });
      } else if (route.path === '/dg-billing-entry') {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.dgBillingEntry'),
          to: '/dg-billing-entry',
          disabled: true,
        });
      } else if (route.path === '/dg-billing-history') {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.dgBillingHistory'),
          to: '/dg-billing-history',
          disabled: true,
        });
      } else if (route.path.startsWith('/dg-billing-history/')) {
        breadcrumbs.push({ text: dashboard, to: '/' });
        breadcrumbs.push({
          text: this.$t('billing.navigation.dgBillingHistory'),
          to: '/dg-billing-history',
        });
        breadcrumbs.push({ text: this.$t('billing.navigation.dgRecordDetails'), disabled: true });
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
          message: this.$t('billing.messages.dataRefreshed'),
        });
      } catch (error) {
        console.error('Error refreshing data:', error);
        this.showMessage({
          type: 'error',
          message: this.$t('billing.messages.refreshFailed'),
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
        color: this.getSnackbarColor(type),
        timeout: type === 'error' ? 8000 : 5000,
        multiLine,
      };
    },

    getSnackbarColor(type) {
      if (type === 'error') return 'error';
      if (type === 'warning') return 'warning';
      if (type === 'info') return 'info';
      return 'success';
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
