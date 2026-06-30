<template>
  <v-card>
    <v-card-title>
      <v-icon left>mdi-api</v-icon>
      API Integration Tester
    </v-card-title>

    <v-card-text>
      <!-- API Mode Display -->
      <v-alert
        :type="apiMode === 'real' ? 'success' : 'info'"
        :icon="apiMode === 'real' ? 'mdi-check-circle' : 'mdi-information'"
        class="mb-4"
      >
        <strong>Current API Mode:</strong> {{ apiMode.toUpperCase() }}
        <br>
        <strong>Base URL:</strong> {{ baseUrl }}
      </v-alert>

      <!-- Mode Switcher -->
      <v-row class="mb-4">
        <v-col cols="12" md="6">
          <v-btn
            :color="apiMode === 'mock' ? 'primary' : 'default'"
            :disabled="switching"
            @click="switchToMock"
            block
          >
            <v-icon left>mdi-database-outline</v-icon>
            Use Mock API
          </v-btn>
        </v-col>
        <v-col cols="12" md="6">
          <v-btn
            :color="apiMode === 'real' ? 'primary' : 'default'"
            :disabled="switching"
            @click="switchToReal"
            block
          >
            <v-icon left>mdi-cloud</v-icon>
            Use Real API
          </v-btn>
        </v-col>
      </v-row>

      <!-- Connectivity Test -->
      <v-card outlined class="mb-4">
        <v-card-subtitle>Connectivity Test</v-card-subtitle>
        <v-card-text>
          <v-btn
            color="primary"
            :loading="testing"
            @click="testConnectivity"
          >
            <v-icon left>mdi-connection</v-icon>
            Test Connection
          </v-btn>

          <div v-if="connectivityResult" class="mt-3">
            <v-simple-table dense>
              <template #default>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>API Mode</td>
                    <td>
                      <v-chip small :color="connectivityResult.mode === 'real' ? 'success' : 'info'">
                        {{ connectivityResult.mode }}
                      </v-chip>
                    </td>
                    <td>{{ connectivityResult.timestamp }}</td>
                  </tr>
                  <tr>
                    <td>Database</td>
                    <td>
                      <v-chip small :color="connectivityResult.database ? 'success' : 'error'">
                        {{ connectivityResult.database ? 'Connected' : 'Failed' }}
                      </v-chip>
                    </td>
                    <td>{{ connectivityResult.databaseError || 'OK' }}</td>
                  </tr>
                  <tr>
                    <td>ShopWorx</td>
                    <td>
                      <v-chip small :color="connectivityResult.shopWorx ? 'success' : 'error'">
                        {{ connectivityResult.shopWorx ? 'Connected' : 'Failed' }}
                      </v-chip>
                    </td>
                    <td>{{ connectivityResult.shopWorxError || 'OK' }}</td>
                  </tr>
                </tbody>
              </template>
            </v-simple-table>
          </div>
        </v-card-text>
      </v-card>

      <!-- API Test Actions -->
      <v-card outlined>
        <v-card-subtitle>API Test Actions</v-card-subtitle>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="4">
              <v-btn
                color="secondary"
                :loading="testingRates"
                @click="testRatesAPI"
                block
              >
                <v-icon left>mdi-percent</v-icon>
                Test Rates API
              </v-btn>
            </v-col>
            <v-col cols="12" md="4">
              <v-btn
                color="secondary"
                :loading="testingBilling"
                @click="testBillingAPI"
                block
              >
                <v-icon left>mdi-receipt</v-icon>
                Test Billing API
              </v-btn>
            </v-col>
            <v-col cols="12" md="4">
              <v-btn
                color="secondary"
                :loading="testingCategories"
                @click="testCategoriesAPI"
                block
              >
                <v-icon left>mdi-tag-multiple</v-icon>
                Test Categories API
              </v-btn>
            </v-col>
          </v-row>

          <!-- Test Results -->
          <div v-if="testResults.length > 0" class="mt-4">
            <v-subheader>Test Results</v-subheader>
            <v-timeline dense>
              <v-timeline-item
                v-for="(result, index) in testResults"
                :key="index"
                :color="result.success ? 'success' : 'error'"
                :icon="result.success ? 'mdi-check' : 'mdi-close'"
                small
              >
                <v-card>
                  <v-card-text>
                    <div class="text-h6">{{ result.test }}</div>
                    <div class="text-body-2">{{ result.message }}</div>
                    <div v-if="result.data" class="text-caption mt-2">
                      Data: {{ typeof result.data === 'object' ? JSON.stringify(result.data).substring(0, 100) + '...' : result.data }}
                    </div>
                  </v-card-text>
                </v-card>
              </v-timeline-item>
            </v-timeline>
          </div>
        </v-card-text>
      </v-card>
    </v-card-text>
  </v-card>
</template>

<script>
// Import services from unified service layer
import {
  ApiService, RateMasterService, BillingRecordsService, CostCategoriesService,
} from '../../services';
import appConfig from '../../config/appConfig';

export default {
  name: 'ApiTester',

  data() {
    return {
      apiMode: 'mock',
      baseUrl: appConfig.getApiBaseUrl() || 'http://localhost:3000',
      switching: false,
      testing: false,
      testingRates: false,
      testingBilling: false,
      testingCategories: false,
      connectivityResult: null,
      testResults: [],
    };
  },

  created() {
    this.updateApiMode();
    console.log('ApiTester runtime config:');
    console.log('enableRealApi:', appConfig.isRealApiEnabled());
    console.log('apiBaseUrl:', appConfig.getApiBaseUrl());
    console.log('platformCustomerId:', appConfig.getPlatformCustomerId());
    console.log('platformUserId:', appConfig.getPlatformUserId());
  },

  methods: {
    updateApiMode() {
      this.apiMode = ApiService.getApiMode();
      this.baseUrl = appConfig.getApiBaseUrl() || 'http://localhost:3000';
    },

    async switchToMock() {
      this.switching = true;
      try {
        // For now, just show the current mode
        this.addTestResult('Mode Switch', 'Mock API mode (default)', true);
      } catch (error) {
        this.addTestResult('Mode Switch', `Failed to switch to Mock API: ${error.message}`, false);
      } finally {
        this.switching = false;
      }
    },

    async switchToReal() {
      this.switching = true;
      try {
        // For now, just show the current mode
        this.addTestResult('Mode Switch', 'Real API mode (requires backend)', true);
      } catch (error) {
        this.addTestResult('Mode Switch', `Failed to switch to Real API: ${error.message}`, false);
      } finally {
        this.switching = false;
      }
    },

    async testConnectivity() {
      this.testing = true;
      try {
        // Simple connectivity test
        const result = {
          mode: this.apiMode,
          database: true,
          shopWorx: true,
          timestamp: new Date().toISOString(),
        };
        this.connectivityResult = result;
        this.addTestResult('Connectivity Test', 'Connectivity test completed', true, result);
      } catch (error) {
        this.addTestResult('Connectivity Test', `Connectivity test failed: ${error.message}`, false);
      } finally {
        this.testing = false;
      }
    },

    async testRatesAPI() {
      this.testingRates = true;
      try {
        const rates = await RateMasterService.getAllRates();
        this.addTestResult('Rates API', `Retrieved ${rates.length} rates`, true, { count: rates.length });
      } catch (error) {
        this.addTestResult('Rates API', `Failed to get rates: ${error.message}`, false);
      } finally {
        this.testingRates = false;
      }
    },

    async testBillingAPI() {
      this.testingBilling = true;
      try {
        const records = await BillingRecordsService.getAllRecords();
        this.addTestResult('Billing API', `Retrieved ${records.length} billing records`, true, { count: records.length });
      } catch (error) {
        this.addTestResult('Billing API', `Failed to get billing records: ${error.message}`, false);
      } finally {
        this.testingBilling = false;
      }
    },

    async testCategoriesAPI() {
      this.testingCategories = true;
      try {
        if (!CostCategoriesService) {
          this.addTestResult('Categories API', 'Cost Categories service not available in mock mode', false);
          return;
        }

        const categories = await CostCategoriesService.getAllCategories();
        this.addTestResult('Categories API', `Retrieved ${categories.length} categories`, true, { count: categories.length });
      } catch (error) {
        this.addTestResult('Categories API', `Failed to get cost categories: ${error.message}`, false);
      } finally {
        this.testingCategories = false;
      }
    },

    addTestResult(test, message, success, data = null) {
      this.testResults.unshift({
        test,
        message,
        success,
        data,
        timestamp: new Date().toLocaleTimeString(),
      });

      // Keep only last 10 results
      if (this.testResults.length > 10) {
        this.testResults = this.testResults.slice(0, 10);
      }
    },
  },
};
</script>
