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
            :color="comparisonCardColor"
            class="mb-4"
          >
            <v-card-text>
              <v-row align="center">
                <v-col cols="12" md="3" class="text-center">
                  <div class="text-subtitle-2">Calculated Amount</div>
                  <div class="text-h5 primary--text">{{ formattedCalculatedAmount }} {{ $currencySymbol }}</div>
                </v-col>

                <v-col cols="12" md="2" class="text-center">
                  <v-icon
                    size="48"
                    :color="comparisonIconColor"
                  >
                    {{ comparisonIcon }}
                  </v-icon>
                </v-col>

                <v-col cols="12" md="3" class="text-center">
                  <div class="text-subtitle-2">Actual Amount</div>
                  <div class="text-h5 secondary--text">{{ formattedActualAmount }} {{ $currencySymbol }}</div>
                </v-col>

                <v-col cols="12" md="4" class="text-center">
                  <div class="text-subtitle-2">Variance</div>
                  <div class="text-h4" :class="varianceTextClass">
                    <v-icon left :color="varianceIconColor">{{ varianceDirectionIcon }}</v-icon>
                    {{ formattedVariance }} {{ $currencySymbol }}
                  </div>
                  <div class="text-caption">
                    {{ variancePercentage }}% {{ varianceDirection }}
                  </div>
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
                outlined
                class="mb-4"
              >
                <div class="text-subtitle-2">{{ varianceStatusTitle }}</div>
                <div>{{ varianceStatusMessage }}</div>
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
                        <v-list-item-subtitle>{{ formattedCalculatedAmount }} {{ $currencySymbol }}</v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>

                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon color="secondary">mdi-receipt</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Actual Bill Amount</v-list-item-title>
                        <v-list-item-subtitle>{{ formattedActualAmount }} {{ $currencySymbol }}</v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>
                  </v-list>
                </v-col>

                <v-col cols="12" md="6">
                  <v-list dense>
                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon :color="varianceIconColor">{{ varianceDirectionIcon }}</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Absolute Variance</v-list-item-title>
                        <v-list-item-subtitle>{{ formattedVariance }} {{ $currencySymbol }}</v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item>

                    <v-list-item>
                      <v-list-item-icon>
                        <v-icon :color="varianceIconColor">mdi-percent</v-icon>
                      </v-list-item-icon>
                      <v-list-item-content>
                        <v-list-item-title>Percentage Variance</v-list-item-title>
                        <v-list-item-subtitle>{{ variancePercentage }}% {{ varianceDirection }}</v-list-item-subtitle>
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
              <v-row class="mt-4" v-if="showVarianceReasons">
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
                          <v-list-item v-for="reason in possibleVarianceReasons" :key="reason.id">
                            <v-list-item-icon>
                              <v-icon :color="reason.color">{{ reason.icon }}</v-icon>
                            </v-list-item-icon>
                            <v-list-item-content>
                              <v-list-item-title>{{ reason.title }}</v-list-item-title>
                              <v-list-item-subtitle>{{ reason.description }}</v-list-item-subtitle>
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
            v-if="showAcceptButton"
            color="success"
            @click="acceptVariance"
          >
            <v-icon left>mdi-check</v-icon>
            Accept Variance
          </v-btn>

          <v-btn
            v-if="showInvestigateButton"
            color="warning"
            class="ml-2"
            @click="investigateVariance"
          >
            <v-icon left>mdi-magnify</v-icon>
            Investigate Variance
          </v-btn>

          <v-btn
            color="info"
            class="ml-2"
            @click="exportComparison"
          >
            <v-icon left>mdi-download</v-icon>
            Export Comparison
          </v-btn>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'BillComparisonComponent',

  props: {
    calculatedAmount: {
      type: Number,
      required: true,
      default: 0,
      validator: (value) => !isNaN(value) && isFinite(value),
    },
    actualAmount: {
      type: Number,
      required: true,
      default: 0,
      validator: (value) => !isNaN(value) && isFinite(value),
    },
    showVarianceReasons: {
      type: Boolean,
      default: true,
    },
    showAcceptButton: {
      type: Boolean,
      default: true,
    },
    showInvestigateButton: {
      type: Boolean,
      default: true,
    },
  },

  computed: {
    normalizedCalculatedAmount() {
      return Number((this.calculatedAmount || 0).toFixed(2));
    },

    normalizedActualAmount() {
      return Number((this.actualAmount || 0).toFixed(2));
    },

    variance() {
      return Number((this.normalizedActualAmount - this.normalizedCalculatedAmount).toFixed(2));
    },

    absoluteVariance() {
      return Number(Math.abs(this.variance).toFixed(2));
    },

    variancePercentageValue() {
      if (this.normalizedCalculatedAmount === 0) return 0;
      return Math.abs(this.variance / this.normalizedCalculatedAmount * 100);
    },

    variancePercentage() {
      return this.variancePercentageValue.toFixed(2);
    },

    varianceDirection() {
      return this.variance >= 0 ? 'higher' : 'lower';
    },

    // Formatting
    formattedCalculatedAmount() {
      return this.normalizedCalculatedAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formattedActualAmount() {
      return this.normalizedActualAmount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formattedVariance() {
      return this.absoluteVariance.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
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
        return 'The calculated and actual amounts are very close. This indicates accurate billing calculations.';
      }
      if (this.variancePercentageValue < 5) {
        return 'There is a small variance between calculated and actual amounts. This is within acceptable limits but may warrant review.';
      }
      return 'There is a significant variance between calculated and actual amounts. This requires investigation to identify the cause.';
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
            description: 'The actual bill may include additional charges not captured in our calculation',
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
    acceptVariance() {
      this.$emit('variance-accepted', {
        calculatedAmount: this.normalizedCalculatedAmount,
        actualAmount: this.normalizedActualAmount,
        variance: this.variance,
        variancePercentage: this.variancePercentageValue,
      });

      this.$emit('show-message', {
        type: 'success',
        message: 'Variance has been accepted and recorded',
      });
    },

    investigateVariance() {
      this.$emit('variance-investigation-requested', {
        calculatedAmount: this.normalizedCalculatedAmount,
        actualAmount: this.normalizedActualAmount,
        variance: this.variance,
        variancePercentage: this.variancePercentageValue,
        possibleReasons: this.possibleVarianceReasons,
      });

      this.$emit('show-message', {
        type: 'info',
        message: 'Variance investigation has been initiated',
      });
    },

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

      this.$emit('export-comparison', comparisonData);

      this.$emit('show-message', {
        type: 'success',
        message: 'Comparison data has been exported',
      });
    },
  },
};
</script>

<style scoped>
.v-progress-linear {
  border-radius: 10px;
}

.v-card--outlined {
  border: 2px solid !important;
}
</style>
