<template>
  <v-card>
    <v-card-title>
      <v-icon left>mdi-calculator</v-icon>
      Bill Calculation Test
    </v-card-title>

    <v-card-text>
      <v-btn
        color="primary"
        :loading="testing"
        @click="testCalculation"
      >
        Test Bill Calculation
      </v-btn>

      <div v-if="result" class="mt-4">
        <v-alert
          :type="result.success ? 'success' : 'error'"
          :icon="result.success ? 'mdi-check' : 'mdi-alert'"
        >
          {{ result.message }}
        </v-alert>

        <div v-if="result.data" class="mt-2">
          <v-expansion-panels>
            <v-expansion-panel>
              <v-expansion-panel-header>Calculation Details</v-expansion-panel-header>
              <v-expansion-panel-content>
                <pre>{{ JSON.stringify(result.data, null, 2) }}</pre>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import { RealBillingCalculationService, ConsumptionData } from '../../services/realApi';

export default {
  name: 'BillCalculationTest',

  data() {
    return {
      testing: false,
      result: null,
    };
  },

  methods: {
    async testCalculation() {
      this.testing = true;
      this.result = null;

      try {
        console.log('Starting bill calculation test...');

        // Create test consumption data
        const consumptionData = new ConsumptionData({
          totalConsumption: 1000,
          initialReading: 10000,
          finalReading: 11000,
          hourlyReadings: [],
          billingPeriod: {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-01-31'),
          },
        });

        console.log('Consumption data created:', consumptionData);

        // Test calculation
        const calculationResult = await RealBillingCalculationService.calculateBill(
          consumptionData,
          50, // kVA demand
          new Date('2024-01-15'),
        );

        console.log('Calculation result:', calculationResult);

        // Check if result has the expected structure
        if (calculationResult && calculationResult.calculatedCharges && calculationResult.calculatedCharges.totalCalculated) {
          this.result = {
            success: true,
            message: `Bill calculation successful! Total: ${calculationResult.calculatedCharges.totalCalculated}`,
            data: calculationResult,
          };
        } else {
          this.result = {
            success: false,
            message: 'Bill calculation returned unexpected structure',
            data: calculationResult,
          };
        }
      } catch (error) {
        console.error('Bill calculation test failed:', error);
        this.result = {
          success: false,
          message: `Bill calculation failed: ${error.message}`,
          data: { error: error.message, stack: error.stack },
        };
      } finally {
        this.testing = false;
      }
    },
  },
};
</script>
