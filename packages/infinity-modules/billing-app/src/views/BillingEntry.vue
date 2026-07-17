<template>
  <div>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <v-icon left>mdi-calculator</v-icon>
            Billing Entry
          </v-card-title>
          <v-card-text>
            <p>Create and calculate new electricity bills</p>

            <!-- Progress Stepper -->
            <v-stepper v-model="currentStep" class="mt-4">
              <v-stepper-header>
                <v-stepper-step :complete="currentStep > 1" step="1">
                  Select Period
                </v-stepper-step>
                <v-divider />
                <v-stepper-step :complete="currentStep > 2" step="2">
                  Enter Data
                </v-stepper-step>
                <v-divider />
                <v-stepper-step :complete="currentStep > 3" step="3">
                  Calculate Bill
                </v-stepper-step>
                <v-divider />
                <v-stepper-step :complete="currentStep > 4" step="4">
                  Review & Save
                </v-stepper-step>
              </v-stepper-header>
            </v-stepper>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Step 1: Billing Period Selection -->
    <v-row class="mt-4" v-show="currentStep === 1">
      <v-col cols="12">
        <BillingPeriodSelector
          ref="periodSelector"
          @consumption-data-retrieved="onConsumptionDataRetrieved"
          @consumption-data-cleared="onConsumptionDataCleared"
          @show-message="showMessage"
        />
      </v-col>
    </v-row>

    <!-- Step 2: Manual Data Entry -->
    <v-row class="mt-4" v-show="currentStep === 2">
      <v-col cols="12">
        <ManualDataEntryForm
          ref="manualDataForm"
          :billing-period="billingPeriod"
          @form-submitted="onManualDataSubmitted"
          @show-message="showMessage"
        />
      </v-col>
    </v-row>

    <!-- Step 3: Bill Calculation and Breakdown -->
    <v-row class="mt-4" v-show="currentStep === 3">
      <v-col cols="12">
        <v-card>
          <v-card-title>
            <v-icon left>mdi-calculator-variant</v-icon>
            Bill Calculation
          </v-card-title>
          <v-card-text>
            <v-btn
              color="primary"
              large
              :loading="calculating"
              @click="calculateBill"
            >
              <v-icon left>mdi-play</v-icon>
              Calculate Bill
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Bill Breakdown Display -->
      <v-col cols="12" v-if="calculatedBill">
        <BillBreakdownDisplay
          :bill-data="calculatedBill"
          use-current-rates
        />
      </v-col>

      <!-- Bill Comparison -->
      <v-col
        cols="12"
        v-if="calculatedBill
          && manualData.actualBillAmount > 0
          && calculatedBill.calculatedCharges
          && calculatedBill.calculatedCharges.totalCalculated"
      >
      </v-col>
    </v-row>

    <!-- Step 4: Review and Save -->
    <v-row class="mt-4" v-show="currentStep === 4">
      <v-col v-if="finalBillData" cols="12">
        <BillSaveComponent
          :bill-data="finalBillData"
          @record-saved="onRecordSaved"
          @show-message="showMessage"
        />
      </v-col>
    </v-row>

    <!-- Navigation Buttons -->
    <v-row class="mt-4">
      <v-col cols="12" class="text-center">
        <v-btn
          v-if="currentStep > 1"
          color="grey"
          @click="previousStep"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          Previous
        </v-btn>

        <v-btn
          v-if="currentStep < 4"
          color="primary"
          class="ml-2"
          :disabled="!canProceedToNextStep"
          @click="nextStep"
        >
          Next
          <v-icon right>mdi-arrow-right</v-icon>
        </v-btn>

        <v-btn
          v-if="currentStep === 1"
          color="grey"
          class="ml-2"
          @click="resetForm"
        >
          <v-icon left>mdi-refresh</v-icon>
          Reset
        </v-btn>
      </v-col>
    </v-row>

    <!-- Success/Error Messages -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      :timeout="snackbar.timeout"
      top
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
  </div>
</template>

<script>
import { mapActions } from 'vuex';
import BillingPeriodSelector from '../components/billing/BillingPeriodSelector.vue';
import ManualDataEntryForm from '../components/billing/ManualDataEntryForm.vue';
import BillBreakdownDisplay from '../components/billing/BillBreakdownDisplay.vue';
import BillSaveComponent from '../components/billing/BillSaveComponent.vue';
import costCategoryMixin from '../mixins/costCategoryMixin';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../utils/billingMode';
import {
  calculateTimeOfUseBillingRate,
  calculateTimeOfUseTotalCalculated,
} from '../utils/timeOfUseBilling';
import appConfig from '../config/appConfig';

export default {
  name: 'BillingEntry',
  mixins: [costCategoryMixin],

  components: {
    BillingPeriodSelector,
    ManualDataEntryForm,
    BillBreakdownDisplay,
    BillSaveComponent,
  },

  data() {
    return {
      currentStep: 1,
      calculating: false,
      consumptionData: null,
      billingPeriod: null,
      manualData: {
        kvaDemand: 0,
        actualBillAmount: 0,
        kvaDemandCharges: 0,
        actualKwhFromBill: 0,
        timeOfUseUnits: null,
        timeOfUseDemand: null,
        oilSurchargeRate: 0,
        notes: '',
      },
      calculatedBill: null,
      finalBillData: null,
      snackbar: {
        show: false,
        message: '',
        color: 'success',
        timeout: 5000,
      },
    };
  },

  computed: {
    canProceedToNextStep() {
      switch (this.currentStep) {
        case 1:
          return this.consumptionData !== null && this.billingPeriod !== null;
        case 2:
          return this.manualData.kvaDemand >= 0
            && this.manualData.actualBillAmount > 0;
        case 3:
          return this.calculatedBill !== null;
        case 4:
          return false; // Final step
        default:
          return false;
      }
    },

    billingMode() {
      return resolveBillingMode({
        activeCategories: this.costCategories,
        consumptionData: this.consumptionData,
        manualData: this.manualData,
        calculatedBill: this.calculatedBill,
      });
    },

    isTimeOfUseMode() {
      return isTimeOfUseBillingMode(this.billingMode);
    },

    shouldUseUnitCostForBilling() {
      return this.isTimeOfUseMode
        || this.calculatedBill?.calculationMode === 'TIME_OF_USE';
    },

    comparisonCalculatedAmount() {
      if (!this.calculatedBill) return 0;
      const consumption = this.manualData.actualKwhFromBill
        || this.calculatedBill?.consumptionData?.totalConsumption
        || 0;
      const unitCostForBilling = this.shouldUseUnitCostForBilling
        ? (this.calculatedBill.unitCostForBilling || this.calculateUnitCostForBilling())
        : 0;

      return this.calculateDisplayedTotal(
        unitCostForBilling,
        consumption,
        this.calculatedBill.calculatedCharges?.totalCalculated || 0,
      );
    },

    usesCalculatedDemandCharge() {
      const calculatedCharges = this.calculatedBill?.calculatedCharges || {};
      return Object.prototype.hasOwnProperty.call(calculatedCharges, 'KVA_DEMAND_CHARGE')
        || Object.prototype.hasOwnProperty.call(calculatedCharges, 'KVA_PER_UNIT_CHARGE');
    },

    timeOfUseTotalDemand() {
      const timeOfUseDemand = this.manualData.timeOfUseDemand
        || this.getTimeOfUseDemandFrom(this.consumptionData)
        || {};
      return Object.values(timeOfUseDemand)
        .reduce((sum, line) => sum + (parseFloat(line?.kw) || 0), 0);
    },

    shouldSplitDemandByTouPeriod() {
      return appConfig.getBillingCapabilities().splitDemandByTouPeriod === true;
    },

    effectiveKvaDemand() {
      return this.isTimeOfUseMode && this.shouldSplitDemandByTouPeriod
        ? this.timeOfUseTotalDemand
        : (parseFloat(this.manualData.kvaDemand) || 0);
    },

    timeOfUseTotalUnits() {
      const timeOfUseUnits = this.manualData.timeOfUseUnits
        || this.getTimeOfUseUnitsFrom(this.consumptionData)
        || {};
      return Object.values(timeOfUseUnits).reduce((sum, line) => (
        sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0)
      ), 0);
    },
  },

  methods: {
    ...mapActions('billing', { calculateBillAction: 'calculateBill' }),

    getTimeOfUseUnitsFrom(data = {}) {
      return data?.timeOfUseUnits
        || data?.touBreakdown
        || {};
    },

    getTimeOfUseDemandFrom(data = {}) {
      return data?.timeOfUseDemand
        || data?.demandBreakdown
        || {};
    },

    onConsumptionDataRetrieved(data) {
      this.consumptionData = data.consumptionData;
      this.billingPeriod = data.billingPeriod;
      this.manualData.timeOfUseUnits = this.getTimeOfUseUnitsFrom(data.consumptionData);
      this.manualData.timeOfUseDemand = this.getTimeOfUseDemandFrom(data.consumptionData);

      this.showMessage({
        type: 'success',
        message: 'Consumption data retrieved successfully. You can now proceed to enter manual data.',
      });
    },

    onConsumptionDataCleared() {
      this.consumptionData = null;
      this.billingPeriod = null;
      this.calculatedBill = null;
      this.finalBillData = null;
      this.manualData.timeOfUseUnits = null;
      this.manualData.timeOfUseDemand = null;
    },

    onManualDataSubmitted(data) {
      const submittedTimeOfUseUnits = this.getTimeOfUseUnitsFrom(data);
      const hasSubmittedTimeOfUseUnits = Object
        .values(submittedTimeOfUseUnits)
        .some((line) => (
          parseFloat(line?.units) || parseFloat(line?.difference) || 0
        ) > 0);
      const fallbackTimeOfUseUnits = this.manualData.timeOfUseUnits
        || this.getTimeOfUseUnitsFrom(this.consumptionData)
        || null;
      const submittedTimeOfUseDemand = this.getTimeOfUseDemandFrom(data);

      this.manualData = {
        ...this.manualData,
        ...data,
        timeOfUseUnits: hasSubmittedTimeOfUseUnits
          ? submittedTimeOfUseUnits
          : fallbackTimeOfUseUnits,
        timeOfUseDemand: Object.keys(submittedTimeOfUseDemand || {}).length
          ? submittedTimeOfUseDemand
          : this.manualData.timeOfUseDemand || null,
        oilSurchargeRate: parseFloat(data.oilSurchargeRate)
          || this.manualData.oilSurchargeRate
          || 0,
      };

      this.showMessage({
        type: 'success',
        message: 'Manual data entered successfully. You can now calculate the bill.',
      });
    },

    async calculateBill() {
      if (!this.consumptionData) {
        this.showMessage({
          type: 'error',
          message: 'Missing required data for bill calculation',
        });
        return;
      }

      this.calculating = true;

      try {
        const calculationData = {
          consumptionData: this.consumptionData,
          kvaDemand: this.effectiveKvaDemand,
          billingDate: new Date(this.billingPeriod.endDate),
          billingMode: this.billingMode,
          tariffMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : 'STANDARD',
          tariffData: this.buildTariffData(),
        };

        const result = await this.calculateBillAction(calculationData);
        const calculatedConsumptionData = this.buildConsumptionDataForSave();
        const unitCostForBilling = this.calculateUnitCostForBilling();
        const totalConsumption = calculatedConsumptionData?.totalConsumption || 0;
        const totalCalculated = this.calculateDisplayedTotal(
          unitCostForBilling,
          totalConsumption,
          result.calculatedCharges.totalCalculated,
        );

        this.calculatedBill = {
          ...result,
          calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : result.calculationMode,
          consumptionData: calculatedConsumptionData,
          timeOfUseUnits: this.manualData.timeOfUseUnits
            || calculatedConsumptionData?.touBreakdown
            || {},
          timeOfUseDemand: this.manualData.timeOfUseDemand
            || calculatedConsumptionData?.demandBreakdown
            || {},
          oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
          unitCostForBilling,
          actualBillAmount: this.manualData.actualBillAmount,
          variance: this.manualData.actualBillAmount - totalCalculated,
        };

        this.showMessage({
          type: 'success',
          message: 'Bill calculated successfully!',
        });
      } catch (error) {
        console.error('Error calculating bill:', error);
        this.showMessage({
          type: 'error',
          message: error.message || 'Failed to calculate bill',
        });
      } finally {
        this.calculating = false;
      }
    },

    onRecordSaved(savedRecord) {
      this.showMessage({
        type: 'success',
        message: `Billing record saved successfully with ID: ${savedRecord.id}`,
      });

      // Optionally redirect to billing history or reset form
      setTimeout(() => {
        this.$router.push('/billing-history');
      }, 2000);
    },

    nextStep() {
      if (this.canProceedToNextStep) {
        this.currentStep += 1;

        // Prepare final bill data when moving to step 4
        if (this.currentStep === 4) {
          const timeOfUseUnits = this.manualData.timeOfUseUnits
            || this.getTimeOfUseUnitsFrom(this.consumptionData)
            || null;
          const timeOfUseDemand = this.manualData.timeOfUseDemand
            || this.getTimeOfUseDemandFrom(this.consumptionData)
            || null;
          const unitCostForBilling = this.calculateUnitCostForBilling();
          const calculatedCharges = this.calculatedBill.calculatedCharges || {};
          const { actualKwhFromBill } = this.manualData;
          const totalConsumption = this.buildConsumptionDataForSave()?.totalConsumption || 0;
          const totalCalculated = this.calculateDisplayedTotal(
            unitCostForBilling,
            totalConsumption,
            calculatedCharges.totalCalculated,
          );
          const serviceCharge = calculatedCharges.SERVICE_CHARGE
            || calculatedCharges.serviceCharges
            || 0;

          this.finalBillData = {
            billingPeriod: this.billingPeriod,
            consumptionData: this.buildConsumptionDataForSave(),
            kvaDemand: this.effectiveKvaDemand,
            calculatedCharges,
            actualBillAmount: this.manualData.actualBillAmount,
            kvaDemandCharges: this.usesCalculatedDemandCharge
              ? 0
              : this.manualData.kvaDemandCharges,
            actualKwhFromBill,
            timeOfUseUnits,
            timeOfUseDemand,
            oilSurchargeRate: this.manualData.oilSurchargeRate,
            serviceCharge,
            unitCostForBilling,
            calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : this.billingMode,
            variance: this.manualData.actualBillAmount - totalCalculated,
            ratesUsed: this.calculatedBill.ratesUsed,
            notes: this.manualData.notes || '',
            createdBy: 'operator',
          };
        }
      }
    },

    previousStep() {
      if (this.currentStep > 1) {
        if (this.currentStep === 2) {
          this.invalidateConsumptionConfirmation();
        }
        this.currentStep -= 1;
      }
    },

    invalidateConsumptionConfirmation() {
      if (this.$refs.periodSelector?.clearConfirmedConsumptionData) {
        this.$refs.periodSelector.clearConfirmedConsumptionData();
      } else {
        this.onConsumptionDataCleared();
      }
    },

    resetForm() {
      this.currentStep = 1;
      this.consumptionData = null;
      this.billingPeriod = null;
      this.manualData = {
        kvaDemand: 0,
        actualBillAmount: 0,
        kvaDemandCharges: 0,
        actualKwhFromBill: 0,
        timeOfUseUnits: null,
        timeOfUseDemand: null,
        oilSurchargeRate: 0,
        notes: '',
      };
      this.calculatedBill = null;
      this.finalBillData = null;

      // Reset child components
      if (this.$refs.periodSelector) {
        this.$refs.periodSelector.reset();
      }
      if (this.$refs.manualDataForm) {
        this.$refs.manualDataForm.resetForm();
      }

      this.showMessage({
        type: 'info',
        message: 'Form has been reset',
      });
    },

    showMessage({ type, message }) {
      this.snackbar = {
        show: true,
        message,
        color: this.getSnackbarColor(type),
        timeout: type === 'error' ? 8000 : 5000,
      };
    },

    getSnackbarColor(type) {
      if (type === 'error') return 'error';
      if (type === 'warning') return 'warning';
      if (type === 'info') return 'info';
      return 'success';
    },

    buildTariffData() {
      if (!this.isTimeOfUseMode) {
        return null;
      }

      const timeOfUseUnits = this.manualData.timeOfUseUnits
        || this.getTimeOfUseUnitsFrom(this.consumptionData)
        || {};
      const timeOfUseDemand = this.getDemandLinesForCalculation();

      return {
        unitLines: timeOfUseUnits,
        demandLines: timeOfUseDemand,
        oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
      };
    },

    calculateUnitCostForBilling() {
      if (!this.shouldUseUnitCostForBilling) {
        return 0;
      }

      return calculateTimeOfUseBillingRate(this.calculatedBill || {
        subtotal: this.calculatedBill?.subtotal,
        calculatedCharges: this.calculatedBill?.calculatedCharges,
        consumptionData: this.consumptionData,
      });
    },

    calculateDisplayedTotal(unitCostForBilling, consumption, fallbackTotal = 0) {
      if (this.shouldUseUnitCostForBilling && this.calculatedBill) {
        return calculateTimeOfUseTotalCalculated(this.calculatedBill);
      }

      const rate = parseFloat(unitCostForBilling) || 0;
      const units = parseFloat(consumption) || 0;

      if (rate > 0 && units > 0) {
        return rate * units;
      }

      return parseFloat(fallbackTotal) || 0;
    },

    buildConsumptionDataForSave() {
      if (!this.isTimeOfUseMode) {
        return this.consumptionData;
      }

      const timeOfUseUnits = this.manualData.timeOfUseUnits
        || this.getTimeOfUseUnitsFrom(this.consumptionData)
        || {};
      const timeOfUseDemand = this.shouldSplitDemandByTouPeriod
        ? (this.manualData.timeOfUseDemand
          || this.getTimeOfUseDemandFrom(this.consumptionData)
          || {})
        : {};
      const totalConsumption = this.timeOfUseTotalUnits
        || this.consumptionData?.totalConsumption
        || 0;

      return {
        ...this.consumptionData,
        totalConsumption,
        timeOfUseUnits,
        timeOfUseDemand,
        touBreakdown: timeOfUseUnits,
        demandBreakdown: timeOfUseDemand,
      };
    },

    getDemandLinesForCalculation() {
      if (this.shouldSplitDemandByTouPeriod) {
        return this.manualData.timeOfUseDemand
          || this.getTimeOfUseDemandFrom(this.consumptionData)
          || {};
      }

      const kvaDemand = parseFloat(this.manualData.kvaDemand) || 0;
      return kvaDemand > 0
        ? { onPeak: { kw: kvaDemand, categoryCode: 'ON_PEAK_DEMAND_CHARGE' } }
        : {};
    },
  },
};
</script>
