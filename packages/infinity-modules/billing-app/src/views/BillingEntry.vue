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
        <BillBreakdownDisplay :bill-data="calculatedBill" />
      </v-col>

      <!-- Bill Comparison -->
      <v-col
        cols="12"
        v-if="calculatedBill
          && manualData.actualBillAmount > 0
          && calculatedBill.calculatedCharges
          && calculatedBill.calculatedCharges.totalCalculated"
      >
        <BillComparisonComponent
          :calculated-amount="comparisonCalculatedAmount"
          :actual-amount="manualData.actualBillAmount || 0"
          @show-message="showMessage"
        />
      </v-col>
    </v-row>

    <!-- Step 4: Review and Save -->
    <v-row class="mt-4" v-show="currentStep === 4">
      <v-col cols="12">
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
import BillComparisonComponent from '../components/billing/BillComparisonComponent.vue';
import BillSaveComponent from '../components/billing/BillSaveComponent.vue';
import costCategoryMixin from '../mixins/costCategoryMixin';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../utils/billingMode';
import {
  calculateThailandBillingRate,
  calculateThailandTotalCalculated,
} from '../utils/thailandBilling';

export default {
  name: 'BillingEntry',
  mixins: [costCategoryMixin],

  components: {
    BillingPeriodSelector,
    ManualDataEntryForm,
    BillBreakdownDisplay,
    BillComparisonComponent,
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
        thailandUnits: null,
        thailandDemand: null,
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
  },

  methods: {
    ...mapActions('billing', { calculateBillAction: 'calculateBill' }),

    onConsumptionDataRetrieved(data) {
      this.consumptionData = data.consumptionData;
      this.billingPeriod = data.billingPeriod;
      this.manualData.thailandUnits = data.consumptionData?.thailandUnits || null;
      this.manualData.thailandDemand = data.consumptionData?.thailandDemand || null;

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
      this.manualData.thailandUnits = null;
      this.manualData.thailandDemand = null;
    },

    onManualDataSubmitted(data) {
      const submittedThailandUnits = data.thailandUnits || {};
      const hasSubmittedThailandUnits = Object
        .values(submittedThailandUnits)
        .some((line) => (
          parseFloat(line?.units) || parseFloat(line?.difference) || 0
        ) > 0);
      const fallbackThailandUnits = this.manualData.thailandUnits
        || this.consumptionData?.thailandUnits
        || this.consumptionData?.touBreakdown
        || null;

      this.manualData = {
        ...this.manualData,
        ...data,
        thailandUnits: hasSubmittedThailandUnits
          ? submittedThailandUnits
          : fallbackThailandUnits,
        thailandDemand: data.thailandDemand || this.manualData.thailandDemand || null,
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
          kvaDemand: this.manualData.kvaDemand,
          billingDate: new Date(this.billingPeriod.endDate),
          billingMode: this.billingMode,
          tariffMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : 'STANDARD',
          tariffData: this.buildTariffData(),
        };

        const result = await this.calculateBillAction(calculationData);
        const calculatedConsumptionData = this.buildConsumptionDataForSave();
        const unitCostForBilling = this.calculateUnitCostForBilling();
        const totalConsumption = this.manualData.actualKwhFromBill
          || calculatedConsumptionData?.totalConsumption
          || 0;
        const totalCalculated = this.calculateDisplayedTotal(
          unitCostForBilling,
          totalConsumption,
          result.calculatedCharges.totalCalculated,
        );

        this.calculatedBill = {
          ...result,
          calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : result.calculationMode,
          consumptionData: calculatedConsumptionData,
          thailandUnits: this.manualData.thailandUnits
            || calculatedConsumptionData?.touBreakdown
            || {},
          thailandDemand: this.manualData.thailandDemand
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
          const thailandUnits = this.manualData.thailandUnits
            || this.consumptionData?.thailandUnits
            || null;
          const thailandDemand = this.manualData.thailandDemand
            || this.consumptionData?.thailandDemand
            || null;
          const unitCostForBilling = this.calculateUnitCostForBilling();
          const calculatedCharges = this.calculatedBill.calculatedCharges || {};
          const actualKwhFromBill = this.isTimeOfUseMode
            ? (this.manualData.actualKwhFromBill || this.consumptionData?.totalConsumption)
            : this.manualData.actualKwhFromBill;
          const totalConsumption = this.manualData.actualKwhFromBill
            || this.consumptionData?.totalConsumption
            || 0;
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
            kvaDemand: this.manualData.kvaDemand,
            calculatedCharges,
            actualBillAmount: this.manualData.actualBillAmount,
            kvaDemandCharges: this.usesCalculatedDemandCharge
              ? 0
              : this.manualData.kvaDemandCharges,
            actualKwhFromBill,
            thailandUnits,
            thailandDemand,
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
        thailandUnits: null,
        thailandDemand: null,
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

      const thailandUnits = this.manualData.thailandUnits
        || this.consumptionData?.thailandUnits
        || {};
      const thailandDemand = this.manualData.thailandDemand
        || this.consumptionData?.thailandDemand
        || {};

      return {
        unitLines: thailandUnits,
        demandLines: thailandDemand,
        oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
      };
    },

    calculateUnitCostForBilling() {
      if (!this.shouldUseUnitCostForBilling) {
        return 0;
      }

      return calculateThailandBillingRate(this.calculatedBill || {
        subtotal: this.calculatedBill?.subtotal,
        calculatedCharges: this.calculatedBill?.calculatedCharges,
        consumptionData: this.consumptionData,
      });
    },

    calculateDisplayedTotal(unitCostForBilling, consumption, fallbackTotal = 0) {
      if (this.shouldUseUnitCostForBilling && this.calculatedBill) {
        return calculateThailandTotalCalculated(this.calculatedBill);
      }

      const rate = Number(parseFloat(unitCostForBilling || 0).toFixed(2));
      const units = Number(parseFloat(consumption || 0).toFixed(2));

      if (rate > 0 && units > 0) {
        return rate * units;
      }

      return parseFloat(fallbackTotal) || 0;
    },

    buildConsumptionDataForSave() {
      if (!this.isTimeOfUseMode) {
        return this.consumptionData;
      }

      const thailandUnits = this.manualData.thailandUnits
        || this.consumptionData?.thailandUnits
        || {};
      const thailandDemand = this.manualData.thailandDemand
        || this.consumptionData?.thailandDemand
        || {};
      const totalConsumption = this.manualData.actualKwhFromBill
        || this.consumptionData?.totalConsumption
        || 0;

      return {
        ...this.consumptionData,
        totalConsumption,
        touBreakdown: thailandUnits,
        demandBreakdown: thailandDemand,
      };
    },
  },
};
</script>
