<template>
  <v-card>
    <v-card-title>Environment Debug</v-card-title>
    <v-card-text>
      <h3>Environment Variables:</h3>
      <pre>{{ envVars }}</pre>

      <h3>API Configuration:</h3>
      <pre>{{ apiConfig }}</pre>

      <v-btn @click="testDirectAPI" color="primary">Test Direct API Call</v-btn>
      <div v-if="apiResult">
        <h3>API Test Result:</h3>
        <pre>{{ apiResult }}</pre>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import appConfig from '../../config/appConfig';

export default {
  name: 'EnvDebug',

  data() {
    return {
      apiResult: null,
    };
  },

  computed: {
    envVars() {
      return {
        enableRealApi: appConfig.isRealApiEnabled(),
        enableMockData: appConfig.isMockDataEnabled(),
        apiBaseUrl: appConfig.getApiBaseUrl(),
        platformCustomerId: appConfig.getPlatformCustomerId(),
        platformUserId: appConfig.getPlatformUserId(),
      };
    },

    apiConfig() {
      return {
        baseUrl: appConfig.getApiBaseUrl() || 'http://localhost:3000',
        realApiEnabled: appConfig.isRealApiEnabled(),
        mockDataEnabled: appConfig.isMockDataEnabled(),
      };
    },
  },

  methods: {
    async testDirectAPI() {
      const baseUrl = appConfig.getApiBaseUrl() || 'http://localhost:3000';
      const customerId = appConfig.getPlatformCustomerId();
      const userId = appConfig.getPlatformUserId();

      try {
        const url = `${baseUrl}/server/elements/billing_rates/records?customerid=${customerId}&userid=${userId}`;

        console.log('Making API call to:', url);

        const response = await fetch(url);
        const data = await response.json();

        this.apiResult = {
          success: true,
          status: response.status,
          url,
          data,
        };
      } catch (error) {
        this.apiResult = {
          success: false,
          error: error.message,
          url: `${baseUrl}/server/elements/billing_rates/records`,
        };
      }
    },
  },
};
</script>
