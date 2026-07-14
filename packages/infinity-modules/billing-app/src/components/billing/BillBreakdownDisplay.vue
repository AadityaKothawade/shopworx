<template>
  <v-card v-if="billData">
    <v-card-title>
      <v-icon left>mdi-receipt</v-icon>
      Bill Breakdown
    </v-card-title>

    <v-card-text>
      <!-- Billing Period Information -->
      <v-row>
        <v-col cols="12">
          <v-card outlined class="mb-4">
            <v-card-title class="subtitle-1 primary--text">
              <v-icon left>mdi-calendar-range</v-icon>
              Billing Period Information
            </v-card-title>

            <v-card-text>
              <v-row>
                <v-col cols="12" md="4">
                  <div class="text-subtitle-2">Billing Period</div>
                  <div class="text-body-1">{{ formattedBillingPeriod }}</div>
                </v-col>

                <v-col v-if="showInitialReading" cols="12" md="4">
                  <div class="text-subtitle-2">Initial Reading</div>
                  <div class="text-body-1">{{ formattedInitialReading }} kWh</div>
                </v-col>

                <v-col v-if="showFinalReading" cols="12" md="4">
                  <div class="text-subtitle-2">Final Reading</div>
                  <div class="text-body-1">{{ formattedFinalReading }} kWh</div>
                </v-col>
              </v-row>

              <v-row>
                <v-col cols="12" md="6">
                  <div class="text-subtitle-2">Total Consumption</div>
                  <div class="text-h6 success--text">{{ formattedTotalConsumption }} kWh</div>
                </v-col>

                <v-col cols="12" md="6">
                  <div class="text-subtitle-2">kVA Demand</div>
                  <div class="text-h6 info--text">{{ formattedKvaDemand }} kVA</div>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Charge Breakdown -->
      <v-row>
        <v-col cols="12">
          <v-card outlined class="mb-4">
            <v-card-title class="subtitle-1 secondary--text">
              <v-icon left>mdi-calculator</v-icon>
              Charge Breakdown
            </v-card-title>

            <v-card-text>
              <!-- Dynamic Charge Breakdown -->
              <div v-if="billData.calculatedCharges">
                <!-- Base Charges Section -->
                <div class="text-subtitle-1 mb-3">Base Charges</div>
                <template v-for="(value, category) in billData.calculatedCharges">
                  <v-row
                    v-if="category
                      && category !== 'totalCalculated'
                      && typeof value === 'number'
                      && typeof category === 'string'
                      && !isHiddenCharge(category)
                      && !isRegulatoryCharge(category)"
                    :key="category"
                    class="mb-2"
                  >
                    <v-col cols="8">
                      <div class="text-body-2">
                        <strong>{{ formatCostCategory(category) }}</strong>
                        <br>
                        <span class="text-caption grey--text">
                          {{ getChargeDescription(category) }}
                        </span>
                      </div>
                    </v-col>
                    <v-col cols="4" class="text-right">
                      <div class="text-h6">{{ $formatCurrency(value) }}</div>
                    </v-col>
                  </v-row>
                </template>

                <v-divider class="mb-3" />

                <!-- Subtotal -->
                <v-row class="mb-3">
                  <v-col cols="8">
                    <div class="text-subtitle-1"><strong>Subtotal (Base Charges)</strong></div>
                  </v-col>
                  <v-col cols="4" class="text-right">
                    <!-- eslint-disable-next-line max-len -->
                    <div class="text-h6 primary--text"><strong>{{ formattedSubtotal }} {{ $currencySymbol }}</strong>
                    </div>
                  </v-col>
                </v-row>

                <!-- Regulatory Charges Section -->
                <template v-if="hasRegulatoryCharges">
                  <div class="text-subtitle-1 mb-3">Regulatory Charges</div>
                  <template v-for="(value, category) in billData.calculatedCharges">
                    <v-row
                      v-if="category
                        && category !== 'totalCalculated'
                        && typeof value === 'number'
                        && typeof category === 'string'
                        && !isHiddenCharge(category)
                        && isRegulatoryCharge(category)"
                      :key="`reg-${category}`"
                      class="mb-2"
                    >
                      <v-col cols="8">
                        <div class="text-body-2">
                          <strong>{{ formatCostCategory(category) }}</strong>
                          <br>
                          <span class="text-caption grey--text">
                            {{ getChargeDescription(category) }}
                          </span>
                        </div>
                      </v-col>
                      <v-col cols="4" class="text-right">
                        <div class="text-h6">{{ $formatCurrency(value) }}</div>
                      </v-col>
                    </v-row>
                  </template>

                  <v-divider class="mb-3" />
                </template>

                <!-- eslint-disable-next-line max-len -->
                <v-row v-if="shouldUseBillingUnitCost && billingUnitCostValue > 0" class="mb-3">
                  <v-col cols="8">
                    <div class="text-subtitle-1"><strong>Unit Cost for Billing</strong></div>
                    <div v-if="shouldUseBillingUnitCost" class="text-caption grey--text">
                      Unit cost used for final bill calculation
                    </div>
                  </v-col>
                  <v-col cols="4" class="text-right">
                    <div class="text-h6 info--text">
                      <strong>{{ formattedUnitCostForBilling }} {{ $currencySymbol }}/kWh</strong>
                    </div>
                  </v-col>
                </v-row>

                <!-- Total Calculated -->
                <v-row class="mb-3">
                  <v-col cols="8">
                    <div class="text-h6"><strong>Total Calculated Amount</strong></div>
                    <div v-if="shouldUseBillingUnitCost" class="text-caption grey--text">
                      {{ formattedBillingConsumption }} kWh x
                      {{ formattedUnitCostForBilling }} {{ $currencySymbol }}/kWh
                    </div>
                  </v-col>
                  <v-col cols="4" class="text-right">
                    <div class="text-h5 success--text">
                      <strong>{{ formattedTotalCalculated }} {{ $currencySymbol }}</strong>
                    </div>
                  </v-col>
                </v-row>
              </div>

              <!-- Actual vs Calculated Comparison -->
              <v-row v-if="billData.actualBillAmount > 0">
                <v-col cols="12">
                  <v-card
                    outlined
                    class="mt-3 comparison-card"
                    :class="`comparison-card--${varianceColor}`"
                  >
                    <v-card-title class="subtitle-2 pb-2">
                      <v-icon left small>mdi-compare</v-icon>
                      Actual vs Calculated Comparison
                      <v-spacer />
                      <v-chip
                        small
                        :color="varianceColor"
                        text-color="white"
                        class="font-weight-medium"
                      >
                        <v-icon left x-small>{{ varianceIcon }}</v-icon>
                        {{ variancePercentage }}% {{ varianceDirection }}
                      </v-chip>
                    </v-card-title>

                    <v-divider />

                    <v-card-text class="pt-3">
                      <v-row align="center">
                        <v-col cols="12" md="4">
                          <div class="text-caption text-uppercase
                            grey--text font-weight-medium mb-1">
                            Calculated Amount
                          </div>
                          <div class="text-h6 font-weight-bold">
                            {{ formattedTotalCalculated }}
                            <span class="text-body-2 grey--text">{{ $currencySymbol }}</span>
                          </div>
                        </v-col>

                        <v-col cols="12" md="4">
                          <div class="text-caption text-uppercase
                            grey--text font-weight-medium mb-1">
                            Actual Amount
                          </div>
                          <div class="text-h6 font-weight-bold">
                            {{ formattedActualAmount }}
                            <span class="text-body-2 grey--text">{{ $currencySymbol }}</span>
                          </div>
                        </v-col>

                        <v-col cols="12" md="4">
                          <div class="text-caption text-uppercase
                            grey--text font-weight-medium mb-1">
                            Variance
                          </div>
                          <div
                            class="text-h6 font-weight-bold d-flex align-center"
                            :class="varianceTextColor"
                          >
                            <v-icon
                              left
                              small
                              :color="varianceIconColor"
                            >
                              {{ varianceIcon }}
                            </v-icon>
                            {{ formattedVariance }}
                            <span class="text-body-2 ml-1">{{ $currencySymbol }}</span>
                          </div>
                        </v-col>
                      </v-row>
                    </v-card-text>
                  </v-card>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Rates Used -->
      <v-row v-if="ratesUsed && ratesUsed.length > 0">
        <v-col cols="12">
          <v-card outlined>
            <v-card-title class="subtitle-1">
              <v-icon left>mdi-table</v-icon>
              Rates Applied
            </v-card-title>

            <v-card-text>
              <v-simple-table dense>
                <template #default>
                  <thead>
                    <tr>
                      <th>Cost Category</th>
                      <th>Rate</th>
                      <th>Type</th>
                      <th>Effective Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(rate, index) in ratesUsed" :key="`rate-${rate.id}-${index}`">
                      <td>{{ formatCostCategory(rate.costCategory) }}</td>
                      <td>{{ formatRate(rate) }}</td>
                      <td>{{ rate.rateType }}</td>
                      <td>{{ formatEffectivePeriod(rate) }}</td>
                    </tr>
                  </tbody>
                </template>
              </v-simple-table>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
import costCategoryMixin from '../../mixins/costCategoryMixin';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../../utils/billingMode';
import { TIME_OF_USE_LEGACY_CODES } from '../../utils/chargeMaster';
import {
  calculateTimeOfUseBillingRate,
  calculateTimeOfUseTotalCalculated,
} from '../../utils/timeOfUseBilling';

const LEGACY_TIME_OF_USE_UNITS_FIELD = ['thai', 'landUnits'].join('');
const LEGACY_TIME_OF_USE_DEMAND_FIELD = ['thai', 'landDemand'].join('');

export default {
  name: 'BillBreakdownDisplay',
  mixins: [costCategoryMixin],

  props: {
    billData: {
      type: Object,
      required: true,
    },
  },

  computed: {
    // Billing Period Information
    formattedBillingPeriod() {
      if (!this.billData.billingPeriod) return 'N/A';
      const start = new Date(this.billData.billingPeriod.startDate).toLocaleDateString();
      const end = new Date(this.billData.billingPeriod.endDate).toLocaleDateString();
      return `${start} - ${end}`;
    },

    formattedInitialReading() {
      return this.billData.consumptionData?.initialReading?.toLocaleString() || '0';
    },

    showInitialReading() {
      return (parseFloat(this.billData.consumptionData?.initialReading) || 0) > 0;
    },

    formattedFinalReading() {
      return this.billData.consumptionData?.finalReading?.toLocaleString() || '0';
    },

    showFinalReading() {
      return (parseFloat(this.billData.consumptionData?.finalReading) || 0) > 0;
    },

    formattedTotalConsumption() {
      return this.billData.consumptionData?.totalConsumption?.toLocaleString() || '0';
    },

    formattedKvaDemand() {
      return this.billData.kvaDemand?.toLocaleString() || '0';
    },

    billingConsumptionValue() {
      const actualKwhFromBill = parseFloat(this.billData.actualKwhFromBill);
      if (!Number.isNaN(actualKwhFromBill) && actualKwhFromBill > 0) {
        return actualKwhFromBill;
      }

      return parseFloat(this.billData.consumptionData?.totalConsumption) || 0;
    },

    formattedBillingConsumption() {
      return this.billingConsumptionValue.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    displayedBillingConsumptionValue() {
      return Number(this.billingConsumptionValue.toFixed(2));
    },

    billingMode() {
      return resolveBillingMode({
        activeCategories: this.costCategories,
        billData: this.billData,
      });
    },

    shouldUseBillingUnitCost() {
      return isTimeOfUseBillingMode(this.billingMode);
    },

    billingUnitCostValue() {
      if (!this.shouldUseBillingUnitCost) return 0;
      return calculateTimeOfUseBillingRate(this.billData);
    },

    calculatedTotalAmount() {
      if (this.shouldUseBillingUnitCost) {
        return calculateTimeOfUseTotalCalculated(this.billData);
      }

      return parseFloat(this.billData.calculatedCharges?.totalCalculated) || 0;
    },

    formattedTotalCalculated() {
      return this.$formatCurrency(this.calculatedTotalAmount, { showSymbol: false });
    },

    formattedActualAmount() {
      return this.$formatCurrency(parseFloat(this.billData.actualBillAmount) || 0, {
        showSymbol: false,
      });
    },

    formattedUnitCostForBilling() {
      return this.$formatCurrency(this.billingUnitCostValue, { showSymbol: false });
    },

    formattedSubtotal() {
      // Calculate subtotal from all base charges (non-regulatory charges)
      const subtotal = Object.entries(this.billData.calculatedCharges || {}).reduce(
        (sum, [category, value]) => {
          if (category
            && category !== 'totalCalculated'
            && typeof category === 'string'
            && typeof value === 'number'
            && !this.isHiddenCharge(category)
            && !this.isRegulatoryCharge(category)) {
            return sum + value;
          }
          return sum;
        },
        0,
      );

      return this.$formatCurrency(subtotal, { showSymbol: false });
    },

    hasRegulatoryCharges() {
      if (!this.billData.calculatedCharges) {
        return false;
      }

      return Object.entries(this.billData.calculatedCharges).some(([category, value]) => (
        category
        && category !== 'totalCalculated'
        && typeof category === 'string'
        && typeof value === 'number'
        && !this.isHiddenCharge(category)
        && Number.isFinite(value)
        && this.isRegulatoryCharge(category)
      ));
    },

    // Variance Calculations
    variance() {
      const actualAmount = parseFloat(this.billData.actualBillAmount) || 0;
      return actualAmount - this.calculatedTotalAmount;
    },

    formattedVariance() {
      return this.$formatCurrency(Math.abs(this.variance), { showSymbol: false });
    },

    variancePercentage() {
      if (!this.calculatedTotalAmount) return '0';
      const percentage = Math.abs((this.variance / this.calculatedTotalAmount) * 100);
      return percentage.toFixed(2);
    },

    varianceDirection() {
      return this.variance >= 0 ? 'higher' : 'lower';
    },

    varianceColor() {
      const absVariance = Math.abs(this.variance);
      const calculatedAmount = this.calculatedTotalAmount;
      // eslint-disable-next-line max-len
      const variancePercentage = calculatedAmount > 0 ? ((absVariance / calculatedAmount)) * 100 : 0;

      if (variancePercentage > 10) return 'error';
      if (variancePercentage > 5) return 'warning';
      return 'success';
    },

    varianceTextColor() {
      return this.variance >= 0 ? 'error--text' : 'warning--text';
    },

    varianceIconColor() {
      return this.variance >= 0 ? 'error' : 'warning';
    },

    varianceIcon() {
      return this.variance >= 0 ? 'mdi-arrow-up' : 'mdi-arrow-down';
    },

    ratesUsed() {
      return this.billData.ratesUsed || [];
    },

    timeOfUseUnits() {
      return this.billData.timeOfUseUnits
        || this.billData.consumptionData?.touBreakdown
        || this.billData[LEGACY_TIME_OF_USE_UNITS_FIELD]
        || {};
    },

    timeOfUseDemand() {
      return this.billData.timeOfUseDemand
        || this.billData.consumptionData?.demandBreakdown
        || this.billData[LEGACY_TIME_OF_USE_DEMAND_FIELD]
        || {};
    },
  },

  methods: {
    // Helper methods for dynamic charge display
    getChargeAmount(categoryCode) {
      return this.billData.calculatedCharges?.[categoryCode] || 0;
    },

    getTimeOfUseDemandRateValue(line = {}, rate = null) {
      const lineRate = parseFloat(line?.rate);
      if (!Number.isNaN(lineRate) && lineRate > 0) {
        return lineRate;
      }

      const fallbackRate = parseFloat(rate?.rate);
      return Number.isNaN(fallbackRate) ? 0 : fallbackRate;
    },

    getTimeOfUseUnitRateValue({
      line = {},
      rate = null,
      units = 0,
      calculatedCharge = 0,
    } = {}) {
      if (calculatedCharge > 0 && units > 0) {
        return calculatedCharge / units;
      }

      const fallbackRate = parseFloat(rate?.rate);
      if (!Number.isNaN(fallbackRate)) {
        return fallbackRate;
      }

      const lineRate = parseFloat(line?.rate);
      return Number.isNaN(lineRate) ? 0 : lineRate;
    },

    getTimeOfUseDemandKwValue({
      line = {},
      category = '',
      lineKey = '',
      rate = 0,
    } = {}) {
      const directKwCandidates = [
        line.kw,
        line.maxDemand,
        line.demand,
        line.value,
        line.kvaDemand,
      ];

      const directKwCandidate = directKwCandidates.find((candidate) => {
        const parsed = parseFloat(candidate);
        return !Number.isNaN(parsed) && parsed > 0;
      });

      if (directKwCandidate !== undefined) {
        return parseFloat(directKwCandidate);
      }

      const calculatedCharge = parseFloat(this.billData.calculatedCharges?.[category]) || 0;
      if (calculatedCharge > 0 && rate > 0) {
        return calculatedCharge / rate;
      }

      if (lineKey === 'onPeak') {
        const kvaDemand = parseFloat(this.billData.kvaDemand);
        if (!Number.isNaN(kvaDemand) && kvaDemand > 0) {
          return kvaDemand;
        }
      }

      return 0;
    },

    getTimeOfUseDemandLine(lineKey) {
      const candidates = [
        this.timeOfUseDemand?.[lineKey],
      ];

      const validCandidate = candidates.find((candidate) => {
        if (!candidate || typeof candidate !== 'object') {
          return false;
        }

        const kw = parseFloat(candidate.kw);
        return !Number.isNaN(kw) && kw > 0;
      });

      if (validCandidate) {
        return validCandidate;
      }

      return candidates.find((candidate) => candidate && typeof candidate === 'object') || {};
    },

    resolveTimeOfUseLineKey(categoryUpper, type) {
      if (!categoryUpper || !type) return null;

      const normalizedCategory = String(categoryUpper).toUpperCase();
      const normalizedType = String(type).toUpperCase();

      if (!normalizedCategory.includes(normalizedType)) {
        return null;
      }

      if (normalizedCategory.includes('ON_PEAK') || normalizedCategory.includes('ONPEAK')) {
        return 'onPeak';
      }

      if (normalizedCategory.includes('OFF_PEAK') || normalizedCategory.includes('OFFPEAK')) {
        return 'offPeak';
      }

      if (normalizedCategory.includes('SUNDAY') || normalizedCategory.includes('SATURDAY_SUNDAY')) {
        return 'sunday';
      }

      if (normalizedType === 'UNIT' && normalizedCategory.includes('MISC')) {
        return 'misc';
      }

      return null;
    },

    isHiddenCharge(category) {
      const hiddenCategories = [
        TIME_OF_USE_LEGACY_CODES.TOTAL_UNITS,
        TIME_OF_USE_LEGACY_CODES.BILLING_UNIT_COST,
        TIME_OF_USE_LEGACY_CODES.TOTAL_UNIT_CHARGES,
        TIME_OF_USE_LEGACY_CODES.TOTAL_DEMAND_CHARGES,
        TIME_OF_USE_LEGACY_CODES.GROSS_CALCULATED,
      ];
      return hiddenCategories.includes(category);
    },

    isRegulatoryCharge(category) {
      // Regulatory charges are typically percentage-based charges
      // Check if the category name contains common regulatory terms
      if (!category || typeof category !== 'string') {
        return false;
      }

      try {
        const regulatoryTerms = [
          'VAT', 'TAX', 'REA', 'EWURA', 'LEVY', 'FEE',
          'NATIONAL_ELECTRIFICATION', 'STREET_LIGHT', 'GETFUND', 'NHIL',
          'KEBS', 'ERC', 'REGULATORY', 'GOVERNMENT',
        ];
        return regulatoryTerms.some((term) => category.toUpperCase().includes(term));
      } catch (error) {
        console.warn('Error checking regulatory charge for category:', category, error);
        return false;
      }
    },

    getChargeDescription(category) {
      if (!category || typeof category !== 'string') return 'Calculated charge';

      try {
        const categoryUpper = category.toUpperCase();
        const rate = this.getRateByCategory(category);
        const rateValue = this.getNumericRate(rate);
        const formattedRate = rateValue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 4,
        });
        const totalConsumptionValue = parseFloat(
          this.billData.consumptionData?.totalConsumption
           ?? this.billData.consumptionData?.total_consumption,
        ) || 0;
        const totalConsumption = totalConsumptionValue.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
        const billingDays = this.calculateBillingDays();

        const timeOfUseUnitLineKey = this.resolveTimeOfUseLineKey(categoryUpper, 'UNIT');
        const timeOfUseDemandLineKey = this.resolveTimeOfUseLineKey(categoryUpper, 'DEMAND');

        if (timeOfUseUnitLineKey) {
          const lineKey = timeOfUseUnitLineKey;
          const line = this.timeOfUseUnits?.[lineKey] || {};
          const calculatedCharge = parseFloat(this.billData.calculatedCharges?.[category]) || 0;
          const unitsValue = parseFloat(line.units)
            || parseFloat(line.difference)
            || 0;
          const lineRateValue = this.getTimeOfUseUnitRateValue({
            line,
            rate,
            units: unitsValue,
            calculatedCharge,
          });
          // eslint-disable-next-line max-len
          const units = (unitsValue || (lineRateValue > 0 ? (calculatedCharge / lineRateValue) : 0)).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          const lineRate = lineRateValue.toLocaleString('en-US', {
            minimumFractionDigits: 4,
            maximumFractionDigits: 4,
          });
          return `${units} kWh × ${lineRate} ${this.$currencySymbol}/kWh`;
        }

        if (timeOfUseDemandLineKey) {
          const lineKey = timeOfUseDemandLineKey;
          const line = this.getTimeOfUseDemandLine(lineKey);
          const demandRateValue = this.getTimeOfUseDemandRateValue(line, rate);
          const kwValue = this.getTimeOfUseDemandKwValue({
            line,
            category: categoryUpper,
            lineKey,
            rate: demandRateValue,
          });
          const kw = kwValue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          const demandRate = demandRateValue.toLocaleString('en-US', {
            minimumFractionDigits: 4,
            maximumFractionDigits: 4,
          });
          return `${kw} kW × ${demandRate} ${this.$currencySymbol}/kW`;
        }

        if (
          categoryUpper === 'OIL_SURCHARGE'
          || categoryUpper === TIME_OF_USE_LEGACY_CODES.OIL_SURCHARGE
        ) {
          const timeOfUseTotalUnits = Object.values(this.timeOfUseUnits).reduce((sum,
            line) => sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0),
          0);
          const surchargeRate = (parseFloat(this.billData.oilSurchargeRate) || parseFloat(rate?.rate) || 0).toLocaleString('en-US', {
            minimumFractionDigits: 4,
            maximumFractionDigits: 4,
          });
          const oilUnits = (timeOfUseTotalUnits || parseFloat(this.billData.consumptionData?.totalConsumption) || 0).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });
          return `${oilUnits} kWh × ${surchargeRate} ${this.$currencySymbol}/kWh`;
        }

        if (categoryUpper === 'KWH_FIXED_CHARGE' || categoryUpper.includes('KWH')) {
          const chargeAmount = parseFloat(this.billData.calculatedCharges?.[category]) || 0;
          // eslint-disable-next-line max-len
          const kwhRate = rateValue || (totalConsumptionValue > 0 ? chargeAmount / totalConsumptionValue : 0);
          const formattedKwhRate = kwhRate.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
          });
          return `${totalConsumption} kWh x ${formattedKwhRate} ${this.$currencySymbol}/kWh`;
        }

        if (categoryUpper === 'KVA_PER_UNIT_CHARGE' || categoryUpper.includes('KVA')) {
          return `${this.formattedKvaDemand} kVA x ${formattedRate} ${this.$currencySymbol}/kVA`;
        }

        if (categoryUpper === 'SERVICE_CHARGE' || categoryUpper.includes('SERVICE')) {
          if (rate?.rateType === 'DAILY') {
            return `${formattedRate} ${this.$currencySymbol}/day × ${billingDays} days`;
          }

          const chargeAmount = this.billData.calculatedCharges?.[category] || 0;
          return `Service charge: ${chargeAmount.toLocaleString()} ${this.$currencySymbol}`;
        }

        if (this.isRegulatoryCharge(category)) {
          const baseAmount = this.getPercentageBaseAmount(category);
          return `${this.$formatCurrency(baseAmount)} × ${rate?.rate || '0'}%`;
        }

        if (rate?.rateType === 'PERCENTAGE') {
          const baseAmount = this.getPercentageBaseAmount(category) || this.getSubtotalAmount();
          return `${this.$formatCurrency(baseAmount)} × ${rate.rate}%`;
        }

        if (rate?.rateType === 'DAILY') {
          return `${formattedRate} ${this.$currencySymbol}/day × ${billingDays} days`;
        }

        if (rate?.rate !== undefined && rate?.rate !== null) {
          return `${totalConsumption} kWh × ${formattedRate} ${this.$currencySymbol}/kWh`;
        }

        return 'Calculated from configured rate';
      } catch (error) {
        console.warn('Error getting charge description for category:', category, error);
        return 'Calculated from configured rate';
      }
    },

    getPercentageBaseAmount(category) {
      // Calculate the base amount that this percentage applies to
      // This should use the actual percentage_applies_to data from the cost category

      // For now, we need to get this information from the backend
      // The proper solution would be to include cost category data with percentage_applies_to
      // in the billing calculation result, but as a temporary fix, we'll calculate
      // the base amount by checking which charges this percentage was actually applied to

      if (!this.billData.calculatedCharges) return 0;

      // Get the percentage charge amount
      const percentageAmount = this.billData.calculatedCharges[category] || 0;
      const rate = this.getRateByCategory(category);

      if (!rate || !rate.rate || percentageAmount === 0) return 0;

      // Reverse calculate the base amount: percentageAmount = baseAmount * (rate/100)
      const baseAmount = ((percentageAmount * 100)) / rate.rate;

      return baseAmount;
    },

    getSubtotalAmount() {
      // Calculate subtotal from all base charges (non-regulatory charges)
      return Object.entries(this.billData.calculatedCharges || {}).reduce(
        (sum, [category, value]) => {
          if (category
            && category !== 'totalCalculated'
            && typeof category === 'string'
            && typeof value === 'number'
            && !this.isHiddenCharge(category)
            && !this.isRegulatoryCharge(category)) {
            return sum + value;
          }
          return sum;
        },
        0,
      );
    },

    calculateBillingDays() {
      // Calculate the number of days in the billing period
      if (!this.billData.billingPeriod) return 30; // Default fallback

      const startDate = new Date(this.billData.billingPeriod.startDate);
      const endDate = new Date(this.billData.billingPeriod.endDate);
      const diffTime = Math.abs(endDate - startDate);
      return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    },

    getRateByCategory(category) {
      return this.ratesUsed.find((rate) => (
        rate.costCategory === category
        || rate.cost_category === category
        || rate.categoryCode === category
        || rate.category_code === category
      ));
    },

    getNumericRate(rate = null) {
      const parsed = parseFloat(rate?.rate);
      return Number.isNaN(parsed) ? 0 : parsed;
    },

    formatRate(rate) {
      if (rate.rateType === 'PERCENTAGE') {
        return `${rate.rate}%`;
      }
      return `${rate.rate.toLocaleString()} ${this.$currencySymbol}`;
    },

    formatEffectivePeriod(rate) {
      const start = new Date(rate.effectiveFrom).toLocaleDateString();
      const end = new Date(rate.effectiveTo).toLocaleDateString();
      return `${start} - ${end}`;
    },
  },
};
</script>

<style scoped>
.v-simple-table th {
  font-weight: 600 !important;
}

.v-card--outlined {
  border: 1px solid rgba(0, 0, 0, 0.12) !important;
}

/* Comparison card: white background with colored left border accent */
.comparison-card {
  border-left-width: 4px !important;
  background-color: #ffffff !important;
}

.comparison-card--success {
  border-left-color: #4caf50 !important;
}

.comparison-card--warning {
  border-left-color: #ff9800 !important;
}

.comparison-card--error {
  border-left-color: #f44336 !important;
}
</style>
