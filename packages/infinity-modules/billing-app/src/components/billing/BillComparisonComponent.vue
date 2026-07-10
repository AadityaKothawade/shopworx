<template>
  <v-card v-if="calculatedAmount !== null && actualAmount !== null">
    <v-card-title>
      <v-icon left>mdi-compare</v-icon>
      Bill Comparison
    </v-card-title>

    <v-card-text>
      <!-- Comparison Overview -->
      <v-row>
        <v-col cols="12">
          <v-card
            outlined
            class="mb-4 comparison-overview-card"
            :class="`comparison-overview-card--${comparisonCardColor}`"
          >
            <v-card-text>
              <v-row align="center">
                <v-col cols="12" md="3" class="text-center">
                  <div class="text-caption text-uppercase
                    grey--text font-weight-medium mb-1">
                    Calculated Amount
                  </div>
                  <div class="text-h6 font-weight-bold">
                    {{ formattedCalculatedAmount }}
                    <span class="text-body-2 grey--text">{{ $currencySymbol }}</span>
                  </div>
                </v-col>

                <v-col cols="12" md="2" class="text-center">
                  <v-icon
                    size="36"
                    :color="comparisonIconColor"
                  >
                    {{ comparisonIcon }}
                  </v-icon>
                </v-col>

                <v-col cols="12" md="3" class="text-center">
                  <div class="text-caption text-uppercase
                    grey--text font-weight-medium mb-1">
                    Actual Amount
                  </div>
                  <div class="text-h6 font-weight-bold">
                    {{ formattedActualAmount }}
                    <span class="text-body-2 grey--text">{{ $currencySymbol }}</span>
                  </div>
                </v-col>

                <v-col cols="12" md="4" class="text-center">
                  <div class="text-caption text-uppercase
                    grey--text font-weight-medium mb-1">
                    Variance
                  </div>
                  <div
                    class="text-h6 font-weight-bold d-flex align-center justify-center"
                    :class="varianceTextClass"
                  >
                    <v-icon
                      left
                      small
                      :color="varianceIconColor"
                    >
                      {{ varianceDirectionIcon }}
                    </v-icon>
                    {{ formattedVariance }}
                    <span class="text-body-2 ml-1 grey--text">{{ $currencySymbol }}</span>
                  </div>
                  <v-chip
                    x-small
                    :color="comparisonCardColor"
                    text-color="white"
                    class="mt-1 font-weight-medium"
                  >
                    {{ variancePercentage }}% {{ varianceDirection }}
                  </v-chip>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Variance Analysis -->
      <v-row>
        <v-col cols="12">
          <v-card outlined>
            <v-card-title class="subtitle-1">
              <v-icon left>mdi-chart-line</v-icon>
              Variance Analysis
            </v-card-title>

            <v-card-text>
              <!-- Variance Status Alert -->
              <v-alert
                :type="varianceAlertType"
                :icon="varianceAlertIcon"
                text
                dense
                class="mb-4"
              >
                <div class="text-subtitle-2">{{ varianceStatusTitle }}</div>
                <div class="text-body-2">{{ varianceStatusMessage }}</div>
              </v-alert>

              <!-- Detailed Variance Information -->
              <v-row>
                <v-col cols="12" md="6">
                  <v-list dense>
                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon color="primary">mdi-calculator</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Calculated Amount</v-list-item-title>
                        <v-list-item-subtitle>
                          {{ formattedCalculatedAmount }} {{ $currencySymbol }}
                        </v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>

                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon color="secondary">mdi-receipt</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Actual Bill Amount</v-list-item-title>
                        <v-list-item-subtitle>
                          {{ formattedActualAmount }} {{ $currencySymbol }}
                        </v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>

                <v-col cols="12" md="6">
                  <v-list dense>
                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon :color="varianceIconColor">
                          {{ varianceDirectionIcon }}
                        </v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Absolute Variance</v-list-item-title>
                        <v-list-item-subtitle>
                          {{ formattedVariance }} {{ $currencySymbol }}
                        </v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>

                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon :color="varianceIconColor">mdi-percent</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Percentage Variance</v-list-item-title>
                        <v-list-item-subtitle>
                          {{ variancePercentage }}% {{ varianceDirection }}
                        </v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>
              </v-row>

              <!-- Variance Threshold Indicators -->
              <v-row class="mt-4">
                <v-col cols="12">
                  <div class="text-subtitle-2 mb-2">Variance Significance</div>
                  <v-progress-linear
                    :value="variancePercentageValue"
                    :color="varianceProgressColor"
                    height="20"
                    rounded
                    class="mb-2"
                  >
                    <template #default="{ value }">
                      <strong>{{ Math.ceil(value) }}%</strong>
                    </template>
                  </v-progress-linear>

                  <div class="d-flex justify-space-between text-caption">
                    <span class="success--text">0% (Perfect Match)</span>
                    <span class="warning--text">5% (Acceptable)</span>
                    <span class="error--text">10%+ (Significant)</span>
                  </div>
                </v-col>
              </v-row>

              <!-- Possible Reasons for Variance -->
              <v-row
                v-if="showVarianceReasons"
                class="mt-4"
              >
                <v-col cols="12">
                  <v-expansion-panels>
                    <v-expansion-panel>
                      <v-expansion-panel-header>
                        <div>
                          <v-icon left>mdi-help-circle</v-icon>
                          Possible Reasons for Variance
                        </div>
                      </v-expansion-panel-header>
                      <v-expansion-panel-content>
                        <v-list dense>
                          <v-list-item
                            v-for="reason in possibleVarianceReasons"
                            :key="reason.id"
                          >
                            <v-list-item-icon>
                              <v-icon :color="reason.color">{{ reason.icon }}</v-icon>
                            </v-list-item-icon>
                            <v-list-item-content>
                              <v-list-item-title>{{ reason.title }}</v-list-item-title>
                              <v-list-item-subtitle>
                                {{ reason.description }}
                              </v-list-item-subtitle>
                            </v-list-item-content>
                          </v-list-item>
                        </v-list>
                      </v-expansion-panel-content>
                    </v-expansion-panel>
                  </v-expansion-panels>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Action Buttons -->
      <v-row class="mt-4">
        <v-col cols="12" class="text-center">
          <v-btn
            color="info"
            outlined
            small
            @click="exportComparison"
          >
            <v-icon left small>mdi-download</v-icon>
            Export Comparison
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import { ExportService } from '../../services/exportService';

export default {
  name: 'BillComparisonComponent',

  props: {
    calculatedAmount: {
      type: Number,
      required: true,
      default: 0,
      validator: (value) => !Number.isNaN(value) && Number.isFinite(value),
    },
    actualAmount: {
      type: Number,
      required: true,
      default: 0,
      validator: (value) => !Number.isNaN(value) && Number.isFinite(value),
    },
    showVarianceReasons: {
      type: Boolean,
      default: true,
    },
  },

  computed: {
    normalizedCalculatedAmount() {
      return parseFloat(this.calculatedAmount) || 0;
    },

    normalizedActualAmount() {
      return parseFloat(this.actualAmount) || 0;
    },

    variance() {
      return this.normalizedActualAmount - this.normalizedCalculatedAmount;
    },

    absoluteVariance() {
      return Math.abs(this.variance);
    },

    variancePercentageValue() {
      if (this.normalizedCalculatedAmount === 0) return 0;
      return Math.abs((this.variance / this.normalizedCalculatedAmount) * 100);
    },

    variancePercentage() {
      return this.variancePercentageValue.toFixed(2);
    },

    varianceDirection() {
      return this.variance >= 0 ? 'higher' : 'lower';
    },

    // Formatting
    formattedCalculatedAmount() {
      return this.$formatCurrency(this.normalizedCalculatedAmount, { showSymbol: false });
    },

    formattedActualAmount() {
      return this.$formatCurrency(this.normalizedActualAmount, { showSymbol: false });
    },

    formattedVariance() {
      return this.$formatCurrency(this.absoluteVariance, { showSymbol: false });
    },

    // Visual Indicators
    comparisonIcon() {
      if (this.variancePercentageValue < 1) return 'mdi-equal';
      return this.variance > 0 ? 'mdi-not-equal' : 'mdi-not-equal';
    },

    comparisonIconColor() {
      if (this.variancePercentageValue < 1) return 'success';
      if (this.variancePercentageValue < 5) return 'warning';
      return 'error';
    },

    comparisonCardColor() {
      if (this.variancePercentageValue < 1) return 'success';
      if (this.variancePercentageValue < 5) return 'warning';
      return 'error';
    },

    varianceDirectionIcon() {
      return this.variance >= 0 ? 'mdi-arrow-up' : 'mdi-arrow-down';
    },

    varianceIconColor() {
      return this.variance >= 0 ? 'error' : 'warning';
    },

    varianceTextClass() {
      return this.variance >= 0 ? 'error--text' : 'warning--text';
    },

    varianceProgressColor() {
      if (this.variancePercentageValue < 1) return 'success';
      if (this.variancePercentageValue < 5) return 'warning';
      return 'error';
    },

    // Alert Properties
    varianceAlertType() {
      if (this.variancePercentageValue < 1) return 'success';
      if (this.variancePercentageValue < 5) return 'warning';
      return 'error';
    },

    varianceAlertIcon() {
      if (this.variancePercentageValue < 1) return 'mdi-check-circle';
      if (this.variancePercentageValue < 5) return 'mdi-alert';
      return 'mdi-alert-circle';
    },

    varianceStatusTitle() {
      if (this.variancePercentageValue < 1) return 'Excellent Match';
      if (this.variancePercentageValue < 5) return 'Acceptable Variance';
      return 'Significant Variance Detected';
    },

    varianceStatusMessage() {
      if (this.variancePercentageValue < 1) {
        return 'The calculated and actual amounts are very close. '
          + 'This indicates accurate billing calculations.';
      }
      if (this.variancePercentageValue < 5) {
        return 'There is a small variance between calculated and actual amounts. '
          + 'This is within acceptable limits but may warrant review.';
      }
      return 'There is a significant variance between calculated and actual amounts. '
        + 'This requires investigation to identify the cause.';
    },

    possibleVarianceReasons() {
      const reasons = [];

      if (this.variance > 0) {
        // Actual is higher than calculated
        reasons.push(
          {
            id: 1,
            icon: 'mdi-plus-circle',
            color: 'error',
            title: 'Additional Charges',
            description: 'The actual bill may include additional charges '
              + 'not captured in our calculation',
          },
          {
            id: 2,
            icon: 'mdi-calendar-clock',
            color: 'warning',
            title: 'Rate Changes',
            description: 'Electricity rates may have changed during the billing period',
          },
          {
            id: 3,
            icon: 'mdi-gauge',
            color: 'info',
            title: 'Meter Reading Differences',
            description: 'Actual meter readings may differ from our consumption data',
          },
        );
      } else {
        // Actual is lower than calculated
        reasons.push(
          {
            id: 4,
            icon: 'mdi-minus-circle',
            color: 'warning',
            title: 'Discounts Applied',
            description: 'The actual bill may include discounts or rebates not accounted for',
          },
          {
            id: 5,
            icon: 'mdi-calculator-variant',
            color: 'info',
            title: 'Calculation Method Differences',
            description: 'The utility company may use different calculation methods or rounding',
          },
          {
            id: 6,
            icon: 'mdi-clock-outline',
            color: 'warning',
            title: 'Billing Period Mismatch',
            description: 'The actual billing period may differ from our selected date range',
          },
        );
      }

      return reasons;
    },
  },

  methods: {
    exportComparison() {
      const comparisonData = {
        calculatedAmount: this.normalizedCalculatedAmount,
        actualAmount: this.normalizedActualAmount,
        variance: this.variance,
        variancePercentage: this.variancePercentageValue,
        varianceDirection: this.varianceDirection,
        status: this.varianceStatusTitle,
        exportDate: new Date().toISOString(),
      };

      try {
        const filename = `bill_comparison_${new Date().toISOString().split('T')[0]}.csv`;

        ExportService.exportComparisonToCSV(comparisonData, filename);
        this.$emit('export-comparison', comparisonData);

        this.$emit('show-message', {
          type: 'success',
          message: 'Comparison data has been exported',
        });
      } catch (error) {
        console.error('Error exporting comparison:', error);
        this.$emit('show-message', {
          type: 'error',
          message: 'Failed to export comparison data',
        });
      }
    },
  },
};
</script>

<style scoped>
.v-progress-linear {
  border-radius: 10px;
}

/* Comparison overview card: white bg with colored left border */
.comparison-overview-card {
  border-left-width: 4px !important;
  background-color: #ffffff !important;
}

.comparison-overview-card--success {
  border-left-color: #4caf50 !important;
}

.comparison-overview-card--warning {
  border-left-color: #ff9800 !important;
}

.comparison-overview-card--error {
  border-left-color: #f44336 !important;
}
</style>
