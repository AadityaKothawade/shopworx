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
                <v-col cols="12" md="4"
                  :class="{ 'col-md-6': !showInitialReading ||
                  !showFinalReading, 'col-md-12': !showInitialReading && !showFinalReading }">
                  <div class="text-subtitle-2">Billing Period</div>
                  <div class="text-body-1">{{ formattedBillingPeriod }}</div>
                </v-col>

                <v-col v-if="showInitialReading"
                cols="12" md="4" :class="{ 'col-md-6': !showFinalReading }">
                  <div class="text-subtitle-2">Initial Reading</div>
                  <div class="text-body-1">{{ formattedInitialReading }} kWh</div>
                </v-col>

                <v-col v-if="showFinalReading"
                cols="12" md="4" :class="{ 'col-md-6': !showInitialReading }">
                  <div class="text-subtitle-2">Final Reading</div>
                  <div class="text-body-1">{{ formattedFinalReading }} kWh</div>
                </v-col>
              </v-row>

              <v-divider class="my-4"></v-divider>

              <v-row>
                <v-col cols="12" md="6"
                :class="{ 'col-md-12': !(formattedKvaDemand && formattedKvaDemand !== '0') }">
                  <div class="text-subtitle-2">Total Consumption</div>
                  <div class="text-h6 success--text">{{ formattedTotalConsumption }} kWh</div>
                </v-col>

                <v-col v-if="formattedKvaDemand && formattedKvaDemand !== '0'" cols="12" md="6">
                  <div class="text-subtitle-2">{{ demandLabel }}</div>
                  <div class="text-h6 info--text">{{ formattedKvaDemand }} {{ demandUnit }}</div>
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
                      <div class="text-h6">
                        {{ $formatCurrency(getDisplayChargeAmount(category, value)) }}
                      </div>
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
                        <div class="text-h6">
                          {{ $formatCurrency(getDisplayChargeAmount(category, value)) }}
                        </div>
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
                      {{ totalCalculationNote }}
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
import { mapActions, mapGetters } from 'vuex';
import costCategoryMixin from '../../mixins/costCategoryMixin';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../../utils/billingMode';
import { getDefaultPercentageDependencies } from '../../utils/chargeMaster';
import {
  calculateTimeOfUseBillingRate,
  calculateTimeOfUseTotalCalculated,
} from '../../utils/timeOfUseBilling';

export default {
  name: 'BillBreakdownDisplay',
  mixins: [costCategoryMixin],

  props: {
    billData: {
      type: Object,
      required: true,
    },
    useCurrentRates: {
      type: Boolean,
      default: false,
    },
  },

  computed: {
    ...mapGetters('rateMaster', ['allRates']),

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
      return this.displayKvaDemand.toLocaleString() || '0';
    },

    demandLabel() {
      return this.shouldUseBillingUnitCost ? 'TOU Demand Total' : 'kVA Demand';
    },

    demandUnit() {
      return this.shouldUseBillingUnitCost ? 'kW' : 'kVA';
    },

    displayKvaDemand() {
      if (!this.shouldUseBillingUnitCost) {
        return parseFloat(this.billData.kvaDemand) || 0;
      }

      const demandBreakdown = this.billData.timeOfUseDemand
        || this.billData.consumptionData?.demandBreakdown
        || {};
      const totalDemand = Object.values(demandBreakdown)
        .reduce((sum, line) => sum + (parseFloat(line?.kw) || 0), 0);

      return totalDemand || parseFloat(this.billData.kvaDemand) || 0;
    },

    billingConsumptionValue() {
      if (this.shouldUseBillingUnitCost) {
        return parseFloat(this.billData.consumptionData?.totalConsumption) || 0;
      }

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

    totalCalculationNote() {
      const source = this.useCurrentRates ? 'Effective charge total' : 'Saved charge total';
      return `${source} for ${this.formattedBillingConsumption} kWh`;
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

      if (!this.useCurrentRates) {
        const savedUnitCost = parseFloat(this.billData.unitCostForBilling);
        if (!Number.isNaN(savedUnitCost) && savedUnitCost > 0) {
          return savedUnitCost;
        }

        const savedBillingRate = this.getRateByCategory('BILLING_UNIT_COST');
        const savedRateValue = parseFloat(savedBillingRate?.rate);
        if (!Number.isNaN(savedRateValue) && savedRateValue > 0) {
          return savedRateValue;
        }
      }

      const subtotal = this.getSubtotalAmount();
      const units = this.billingConsumptionValue;

      return calculateTimeOfUseBillingRate({
        ...this.billData,
        subtotal,
        calculatedCharges: {
          ...(this.billData.calculatedCharges || {}),
          GROSS_CALCULATED: subtotal,
          TOTAL_UNITS: units,
        },
        consumptionData: {
          ...(this.billData.consumptionData || {}),
          totalConsumption: units,
        },
      });
    },

    calculatedTotalAmount() {
      if (this.shouldUseBillingUnitCost) {
        if (!this.useCurrentRates) {
          return parseFloat(this.billData.calculatedCharges?.totalCalculated) || 0;
        }

        return calculateTimeOfUseTotalCalculated({
          ...this.billData,
          subtotal: this.getSubtotalAmount(),
          calculatedCharges: {
            ...(this.billData.calculatedCharges || {}),
            GROSS_CALCULATED: this.getSubtotalAmount(),
            TOTAL_UNITS: this.billingConsumptionValue,
          },
          consumptionData: {
            ...(this.billData.consumptionData || {}),
            totalConsumption: this.billingConsumptionValue,
          },
        });
      }

      if (!this.useCurrentRates) {
        return parseFloat(this.billData.calculatedCharges?.totalCalculated) || 0;
      }

      const currentTotal = this.getCurrentDisplayedTotalAmount();
      return currentTotal > 0
        ? currentTotal
        : parseFloat(this.billData.calculatedCharges?.totalCalculated) || 0;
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
      return this.$formatCurrency(this.getSubtotalAmount(), { showSymbol: false });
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
      if (!this.useCurrentRates) {
        return this.billData.ratesUsed || [];
      }

      const categories = Object.keys(this.billData.calculatedCharges || {})
        .filter((category) => category && category !== 'totalCalculated' && !this.isHiddenCharge(category));
      return categories
        .map((category) => this.getRateByCategory(category))
        .filter(Boolean)
        .filter((rate, index, rates) => {
          const rateId = rate.id || rate._id || this.getRateCategoryCode(rate);
          return rates.findIndex((item) => (
            (item.id || item._id || this.getRateCategoryCode(item)) === rateId
          )) === index;
        });
    },

    timeOfUseUnits() {
      return this.billData.timeOfUseUnits
        || this.billData.consumptionData?.touBreakdown
        || {};
    },

    timeOfUseDemand() {
      return this.billData.timeOfUseDemand
        || this.billData.consumptionData?.demandBreakdown
        || {};
    },
  },

  created() {
    if (this.useCurrentRates && (!this.allRates || this.allRates.length === 0)) {
      this.fetchRates().catch((error) => {
        console.error('Error loading current billing rates:', error);
      });
    }
  },

  methods: {
    ...mapActions('rateMaster', ['fetchRates']),

    // Helper methods for dynamic charge display
    getChargeAmount(categoryCode) {
      return this.billData.calculatedCharges?.[categoryCode] || 0;
    },

    getTimeOfUseDemandRateValue(rate = null) {
      const currentRate = parseFloat(rate?.rate);
      return Number.isNaN(currentRate) ? 0 : currentRate;
    },

    getTimeOfUseUnitRateValue({
      rate = null,
    } = {}) {
      const currentRate = parseFloat(rate?.rate);
      return Number.isNaN(currentRate) ? 0 : currentRate;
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
        'TOTAL_UNITS',
        'BILLING_UNIT_COST',
        'TOTAL_UNIT_CHARGES',
        'TOTAL_DEMAND_CHARGES',
        'GROSS_CALCULATED',
      ];
      const normalizedCategory = String(category || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');

      return hiddenCategories.some((hiddenCategory) => (
        normalizedCategory === hiddenCategory || normalizedCategory.endsWith(`_${hiddenCategory}`)
      ));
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
          const demandRateValue = this.getTimeOfUseDemandRateValue(rate);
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
        ) {
          const timeOfUseTotalUnits = Object.values(this.timeOfUseUnits).reduce((sum,
            line) => sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0),
          0);
          const surchargeRate = (parseFloat(rate?.rate) || 0).toLocaleString('en-US', {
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
          const formattedKwhRate = rateValue.toLocaleString('en-US', {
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
          const baseAmount = this.getPercentageBaseAmount(category);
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
      if (!this.billData.calculatedCharges) return 0;

      const dependencies = this.getPercentageDependencies(category);
      if (dependencies.length) {
        const dependencyTotal = dependencies.reduce((sum, dependencyCategory) => (
          sum + this.getDisplayChargeAmount(
            dependencyCategory,
            this.billData.calculatedCharges?.[dependencyCategory] || 0,
          )
        ), 0);

        if (dependencyTotal > 0) {
          return dependencyTotal;
        }
      }

      const percentageAmount = this.billData.calculatedCharges[category] || 0;
      const rate = this.getRateByCategory(category);

      if (!rate || !rate.rate || percentageAmount === 0) return 0;

      return ((percentageAmount * 100)) / rate.rate;
    },

    getPercentageDependencies(category) {
      const categoryConfig = this.costCategories.find((item) => (
        (item.category_code || item.categoryCode || item.code) === category
      ));
      const configuredDependencies = this.normalizePercentageAppliesTo(
        categoryConfig?.percentage_applies_to || categoryConfig?.percentageAppliesTo,
      );

      return configuredDependencies.length
        ? configuredDependencies
        : getDefaultPercentageDependencies(category);
    },

    normalizePercentageAppliesTo(appliesTo) {
      if (Array.isArray(appliesTo)) {
        return appliesTo.filter(Boolean);
      }

      if (typeof appliesTo === 'string') {
        try {
          const parsed = JSON.parse(appliesTo);
          return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
        } catch (error) {
          return appliesTo.split(',').map((value) => value.trim()).filter(Boolean);
        }
      }

      return [];
    },

    getDisplayChargeAmount(category, savedAmount = 0) {
      if (!this.useCurrentRates) {
        return savedAmount;
      }

      const currentAmount = this.calculateCurrentChargeAmount(category);
      return currentAmount !== null ? currentAmount : savedAmount;
    },

    calculateCurrentChargeAmount(category) {
      if (!category || typeof category !== 'string') return null;

      const categoryUpper = category.toUpperCase();
      const rate = this.getRateByCategory(category);
      const rateValue = this.getNumericRate(rate);
      const totalConsumptionValue = parseFloat(
        this.billData.consumptionData?.totalConsumption
        ?? this.billData.consumptionData?.total_consumption,
      ) || 0;

      const timeOfUseUnitLineKey = this.resolveTimeOfUseLineKey(categoryUpper, 'UNIT');
      if (timeOfUseUnitLineKey && rateValue > 0) {
        const line = this.timeOfUseUnits?.[timeOfUseUnitLineKey] || {};
        const units = parseFloat(line.units) || parseFloat(line.difference) || 0;
        return units * rateValue;
      }

      const timeOfUseDemandLineKey = this.resolveTimeOfUseLineKey(categoryUpper, 'DEMAND');
      if (timeOfUseDemandLineKey && rateValue > 0) {
        const line = this.getTimeOfUseDemandLine(timeOfUseDemandLineKey);
        const kw = Math.max(parseFloat(line?.kw) || 0, 0);
        return kw * rateValue;
      }

      if (categoryUpper === 'OIL_SURCHARGE' && rateValue > 0) {
        const timeOfUseTotalUnits = Object.values(this.timeOfUseUnits).reduce((sum,
          line) => sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0),
        0);
        return (timeOfUseTotalUnits || totalConsumptionValue) * rateValue;
      }

      if ((categoryUpper === 'KWH_FIXED_CHARGE' || categoryUpper.includes('KWH')) && rateValue > 0) {
        return totalConsumptionValue * rateValue;
      }

      if ((categoryUpper === 'KVA_PER_UNIT_CHARGE' || categoryUpper.includes('KVA')) && rateValue > 0) {
        return this.displayKvaDemand * rateValue;
      }

      if (categoryUpper === 'SERVICE_CHARGE' || categoryUpper.includes('SERVICE')) {
        if (rate?.rateType === 'DAILY' && rateValue > 0) {
          return rateValue * this.calculateBillingDays();
        }
        return rateValue > 0 ? rateValue : null;
      }

      if ((this.isRegulatoryCharge(category) || rate?.rateType === 'PERCENTAGE') && rateValue > 0) {
        const baseAmount = this.getPercentageBaseAmount(category);
        return (baseAmount * rateValue) / 100;
      }

      return null;
    },

    getCurrentDisplayedTotalAmount() {
      return Object.entries(this.billData.calculatedCharges || {}).reduce(
        (sum, [category, value]) => {
          if (category
            && category !== 'totalCalculated'
            && typeof category === 'string'
            && typeof value === 'number'
            && !this.isHiddenCharge(category)) {
            return sum + this.getDisplayChargeAmount(category, value);
          }
          return sum;
        },
        0,
      );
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
            return sum + this.getDisplayChargeAmount(category, value);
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
      if (!this.useCurrentRates) {
        return (this.billData.ratesUsed || []).find((rate) => (
          this.getRateCategoryCode(rate) === category
        )) || null;
      }

      const billingDate = this.getRateEffectiveDate();
      const categoryCode = String(category || '');
      const matchingRates = (this.allRates || [])
        .filter((rate) => {
          const costCategory = this.getRateCategoryCode(rate);
          const isActive = rate.isActive !== false && rate.is_active !== false;
          return isActive && costCategory === categoryCode;
        })
        .sort((a, b) => new Date(b.effectiveFrom || b.effective_from)
          - new Date(a.effectiveFrom || a.effective_from));

      return matchingRates.find((rate) => this.isRateEffectiveForDate(rate, billingDate)) || null;
    },

    getRateCategoryCode(rate = {}) {
      return rate.costCategory
        || rate.cost_category
        || rate.categoryCode
        || rate.category_code
        || '';
    },

    getRateEffectiveDate() {
      return new Date(
        this.billData.billingPeriod?.endDate
        || this.billData.billingPeriod?.startDate
        || this.billData.consumptionData?.billingPeriod?.endDate
        || Date.now(),
      );
    },

    isRateEffectiveForDate(rate = {}, date = new Date()) {
      const effectiveFrom = new Date(rate.effectiveFrom || rate.effective_from);
      const effectiveTo = new Date(rate.effectiveTo || rate.effective_to);
      const checkTime = date.getTime();
      return effectiveFrom.getTime() <= checkTime && effectiveTo.getTime() >= checkTime;
    },

    getNumericRate(rate = null) {
      const parsed = parseFloat(rate?.rate);
      return Number.isNaN(parsed) ? 0 : parsed;
    },

    formatRate(rate) {
      if ((rate.rateType || rate.rate_type) === 'PERCENTAGE') {
        return `${rate.rate}%`;
      }
      return `${parseFloat(rate.rate || 0).toLocaleString()} ${this.$currencySymbol}`;
    },

    formatEffectivePeriod(rate) {
      const start = new Date(rate.effectiveFrom || rate.effective_from).toLocaleDateString();
      const end = new Date(rate.effectiveTo || rate.effective_to).toLocaleDateString();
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
