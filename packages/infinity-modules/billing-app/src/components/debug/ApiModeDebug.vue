<template>
  <v-card class="ma-4">
    <v-card-title>
      <v-icon left>mdi-api</v-icon>
      API Mode Debug
    </v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="12" md="6">
          <h3>Environment Variables</h3>
          <v-simple-table dense>
            <tbody>
              <tr>
                <td><strong>VUE_APP_ENABLE_REAL_API</strong></td>
                <td>{{ envVars.realApi }}</td>
                <td>
                  <v-chip
                    :color="envVars.realApi === 'true' ? 'success' : 'warning'"
                    small
                  >
                    {{ envVars.realApi === 'true' ? 'Real API' : 'Mock API' }}
                  </v-chip>
                </td>
              </tr>
              <tr>
                <td><strong>VUE_APP_ENABLE_MOCK_DATA</strong></td>
                <td>{{ envVars.mockData }}</td>
                <td>
                  <v-chip
                    :color="envVars.mockData === 'false' ? 'success' : 'warning'"
                    small
                  >
                    {{ envVars.mockData === 'false' ? 'Real Data' : 'Mock Data' }}
                  </v-chip>
                </td>
              </tr>
              <tr>
                <td><strong>VUE_APP_API_BASE_URL</strong></td>
                <td>{{ envVars.baseUrl }}</td>
                <td>
                  <v-chip
                    :color="envVars.baseUrl.includes('repo.shopworx.io') ? 'success' : 'info'"
                    small
                  >
                    {{ envVars.baseUrl.includes('repo.shopworx.io') ? 'Production' : 'Development' }}
                  </v-chip>
                </td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-col>

        <v-col cols="12" md="6">
          <h3>Service Status</h3>
          <v-simple-table dense>
            <tbody>
              <tr>
                <td><strong>API Service Mode</strong></td>
                <td>{{ serviceStatus.apiMode }}</td>
                <td>
                  <v-chip
                    :color="serviceStatus.apiMode === 'real' ? 'success' : 'warning'"
                    small
                  >
                    {{ serviceStatus.apiMode }}
                  </v-chip>
                </td>
              </tr>
              <tr>
                <td><strong>Rate Master Service</strong></td>
                <td>{{ serviceStatus.rateMasterService }}</td>
                <td>
                  <v-chip
                    :color="serviceStatus.rateMasterService.includes('Real') ? 'success' : 'warning'"
                    small
                  >
                    {{ serviceStatus.rateMasterService.includes('Real') ? 'Real' : 'Mock' }}
                  </v-chip>
                </td>
              </tr>
              <tr>
                <td><strong>Billing Service</strong></td>
                <td>{{ serviceStatus.billingService }}</td>
                <td>
                  <v-chip
                    :color="serviceStatus.billingService.includes('Real') ? 'success' : 'warning'"
                    small
                  >
                    {{ serviceStatus.billingService.includes('Real') ? 'Real' : 'Mock' }}
                  </v-chip>
                </td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-col>
      </v-row>

      <v-row class="mt-4">
        <v-col cols="12">
          <h3>Quick API Test</h3>
          <v-btn
            @click="testApiConnection"
            :loading="testing"
            color="primary"
            class="mr-2"
          >
            Test API Connection
          </v-btn>
          <v-btn
            @click="testRateService"
            :loading="testingRates"
            color="secondary"
          >
            Test Rate Service
          </v-btn>
        </v-col>
      </v-row>

      <v-row v-if="testResults.length > 0" class="mt-4">
        <v-col cols="12">
          <h3>Test Results</h3>
          <v-alert
            v-for="(result, index) in testResults"
            :key="index"
            :type="result.type"
            dense
            class="mb-2"
          >
            <strong>{{ result.title }}:</strong> {{ result.message }}
          </v-alert>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { ApiService, RateMasterService, BillingRecordsService } from '../../services';
import appConfig from '../../config/appConfig';

export default {
  name: 'ApiModeDebug',
  data() {
    return {
      testing: false,
      testingRates: false,
      testResults: [],
    };
  },
  computed: {
    envVars() {
      return {
        realApi: String(appConfig.isRealApiEnabled()),
        mockData: String(appConfig.isMockDataEnabled()),
        baseUrl: appConfig.getApiBaseUrl() || 'undefined',
      };
    },
    serviceStatus() {
      return {
        apiMode: ApiService.getApiMode(),
        rateMasterService: RateMasterService ? RateMasterService.constructor.name : 'null',
        billingService: BillingRecordsService ? BillingRecordsService.constructor.name : 'null',
      };
    },
  },
  methods: {
    async testApiConnection() {
      this.testing = true;
      this.testResults = [];

      try {
        const result = await ApiService.testConnectivity();

        this.testResults.push({
          type: 'info',
          title: 'API Mode',
          message: `Currently using ${result.mode} API`,
        });

        this.testResults.push({
          type: result.shopWorx ? 'success' : 'error',
          title: 'ShopWorx Connection',
          message: result.shopWorx ? 'Connected successfully' : `Failed: ${result.shopWorxError || 'Unknown error'}`,
        });

        this.testResults.push({
          type: result.database ? 'success' : 'error',
          title: 'Database Connection',
          message: result.database ? 'Connected successfully' : `Failed: ${result.databaseError || 'Unknown error'}`,
        });
      } catch (error) {
        this.testResults.push({
          type: 'error',
          title: 'Connection Test Failed',
          message: error.message,
        });
      } finally {
        this.testing = false;
      }
    },

    async testRateService() {
      this.testingRates = true;

      try {
        const rates = await RateMasterService.getAllRates();

        this.testResults.push({
          type: 'success',
          title: 'Rate Service Test',
          message: `Successfully fetched ${rates.length} rates using ${RateMasterService.constructor.name}`,
        });

        if (rates.length > 0) {
          this.testResults.push({
            type: 'info',
            title: 'Sample Rate',
            message: `ID: ${rates[0].id}, Category: ${rates[0].costCategory || rates[0].cost_category}, Rate: ${rates[0].rate}`,
          });
        }
      } catch (error) {
        this.testResults.push({
          type: 'error',
          title: 'Rate Service Test Failed',
          message: error.message,
        });
      } finally {
        this.testingRates = false;
      }
    },
  },

  mounted() {
    // Log the current configuration
    console.log('API Mode Debug Component Loaded');
    console.log('Runtime config:', this.envVars);
    console.log('Service Status:', this.serviceStatus);
    console.log('API Service:', ApiService);
    console.log('Rate Master Service:', RateMasterService);
  },
};
</script>
