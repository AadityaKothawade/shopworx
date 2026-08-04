<template>
  <div>

    <!-- ── Header bar ──────────────────────────────────────────────────── -->
    <div class="d-flex align-center px-2 py-2">
      <v-icon class="mr-2">mdi-pencil</v-icon>
      <span class="text-subtitle-1 font-weight-medium">Edit Billing Record</span>
      <v-chip
        v-if="originalRecord"
        color="info"
        text-color="white"
        x-small
        class="ml-2"
      >
        {{ originalRecord._id || originalRecord.id }}
      </v-chip>
      <v-spacer />
      <span class="text-caption grey--text mr-3">
        Step {{ editStep }} of 2 —
        {{ editStep === 1 ? 'Period &amp; Data' : 'Review &amp; Save' }}
      </span>
      <v-btn text x-small @click="cancelEdit">
        <v-icon x-small left>mdi-close</v-icon>Cancel
      </v-btn>
    </div>

    <v-divider />

    <!-- Loading -->
    <div v-if="loading && !originalRecord" class="text-center pa-8">
      <v-progress-circular indeterminate color="primary" size="48" />
      <div class="text-body-2 mt-3 grey--text">Loading billing record…</div>
    </div>

    <!-- Error -->
    <v-alert
      v-if="error"
      type="error"
      dense
      dismissible
      class="ma-3"
      @input="clearError"
    >
      {{ error }}
    </v-alert>

    <template v-if="originalRecord">

      <!-- ── STEP 1: Period & Data ──────────────────────────────────── -->
      <div v-show="editStep === 1" class="pa-4">

        <!-- Record meta -->
        <div class="d-flex align-center mb-3">
          <span class="text-caption grey--text">
            Created {{ formatDateTime(originalRecord.createdAt) }}
          </span>
          <span v-if="originalRecord.updatedAt" class="text-caption grey--text ml-3">
            · Modified {{ formatDateTime(originalRecord.updatedAt) }}
          </span>
        </div>

        <!-- Period selector (edit mode — pre-populated) -->
        <BillingPeriodSelector
          ref="periodSelector"
          :edit-mode="true"
          :initial-data="periodSelectorData"
          @consumption-data-retrieved="onConsumptionDataRetrieved"
          @show-message="showMessage"
        />

        <!-- Manual data form -->
        <div v-if="consumptionData" class="mt-4">
          <v-divider class="mb-4" />
          <ManualDataEntryForm
            ref="manualDataForm"
            :edit-mode="true"
            :initial-data="manualDataFormData"
            :billing-period="consumptionData.billingPeriod"
            :consumption-data="consumptionData"
            :show-validation-status="false"
            @data-updated="onManualDataUpdated"
            @show-message="showMessage"
          />
        </div>

        <v-divider class="mt-4" />
        <div class="d-flex justify-end pa-3">
          <v-btn
            color="primary"
            :disabled="!consumptionData
              || !consumptionData.billingPeriod
              || manualData.actualBillAmount === null
              || manualData.actualBillAmount === undefined
              || manualData.actualBillAmount === ''"
            :loading="recalculateInFlight"
            @click="goToReviewStep"
          >
            Review &amp; Save
            <v-icon right small>mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>

      <!-- ── STEP 2: Review & Save ──────────────────────────────────── -->
      <div v-show="editStep === 2">

        <!-- Recalculating -->
        <div v-if="recalculateInFlight" class="text-center pa-8">
          <v-progress-circular indeterminate color="primary" size="48" />
          <div class="text-body-2 mt-3 grey--text">Recalculating bill…</div>
        </div>

        <template v-else-if="calculatedBill && billBreakdownData">
          <BillBreakdownDisplay
            :bill-data="billBreakdownData"
            use-current-rates
          />
          <BillSaveComponent
            ref="saveComponent"
            :edit-mode="true"
            :bill-data="billBreakdownData"
            :original-record="originalRecord"
            :updated-record="updatedRecord"
            :calculated-bill="calculatedBill"
            :consumption-data="consumptionData"
            :manual-data="manualData"
            @save-success="onSaveSuccess"
            @save-error="onSaveError"
            @show-message="showMessage"
          />
        </template>

        <v-divider />
        <div class="pa-3">
          <v-btn text small @click="editStep = 1">
            <v-icon left small>mdi-arrow-left</v-icon>Back
          </v-btn>
        </div>
      </div>

    </template>

    <!-- Success Dialog -->
    <v-dialog v-model="showSuccessDialog" max-width="480">
      <v-card>
        <v-card-title class="success--text">
          <v-icon left color="success">mdi-check-circle</v-icon>
          Record Updated
        </v-card-title>
        <v-card-text>
          <div v-if="originalRecord">
            Record <strong>{{ originalRecord._id || originalRecord.id }}</strong>
            has been updated successfully.
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="goToDetail">View Record</v-btn>
          <v-btn text @click="goToHistory">History</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script>
/* eslint-disable max-len */
import { mapState, mapActions, mapGetters } from 'vuex';
import BillingPeriodSelector from '../components/billing/BillingPeriodSelector.vue';
import ManualDataEntryForm from '../components/billing/ManualDataEntryForm.vue';
import BillBreakdownDisplay from '../components/billing/BillBreakdownDisplay.vue';
import BillSaveComponent from '../components/billing/BillSaveComponent.vue';
import costCategoryMixin from '../mixins/costCategoryMixin';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../utils/billingMode';
import { calculateTimeOfUseBillingRate, calculateTimeOfUseTotalCalculated, getTimeOfUseSubtotalBasis } from '../utils/timeOfUseBilling';
import appConfig from '../config/appConfig';

export default {
  name: 'BillingEdit',
  mixins: [costCategoryMixin],

  components: {
    BillingPeriodSelector,
    ManualDataEntryForm,
    BillBreakdownDisplay,
    BillSaveComponent,
  },

  props: {
    id: {
      type: String,
      required: true,
      validator(value) {
        return value && value.trim().length > 0;
      },
    },
  },

  data() {
    return {
      currentStep: '1',
      editStep: 1,
      originalRecord: null,
      consumptionData: null,
      manualData: {
        kvaDemand: null,
        actualBillAmount: null,
        kvaDemandCharges: 0,
        actualKwhFromBill: null,
        timeOfUseUnits: null,
        timeOfUseDemand: null,
        oilSurchargeRate: 0,
        notes: '',
      },
      calculatedBill: null,
      showSuccessDialog: false,
      recalculateTimer: null,
      recalculateInFlight: false,
      recalculateQueued: false,
      needsRecalculation: false,
    };
  },

  computed: {
    ...mapState('billing', ['loading', 'error']),
    ...mapGetters('billing', ['isEditMode']),

    periodSelectorData() {
      const billingPeriod = this.consumptionData?.billingPeriod || this.originalRecord?.billingPeriod;
      const consumptionData = this.buildConsumptionDataForSave();
      const recordId = this.originalRecord?._id || this.originalRecord?.id;

      if (!this.originalRecord || !billingPeriod || !consumptionData) return null;

      return {
        _id: recordId, // Include record ID for overlap exclusion
        billingPeriod,
        consumptionData: {
          ...consumptionData,
          touBreakdown: this.manualData.timeOfUseUnits || consumptionData?.touBreakdown || {},
          demandBreakdown: this.manualData.timeOfUseDemand || consumptionData?.demandBreakdown || {},
        },
      };
    },

    manualDataFormData() {
      if (!this.originalRecord) return null;

      return {
        kvaDemand: this.manualData.kvaDemand ?? this.originalRecord.kvaDemand ?? 0,
        actualBillAmount: this.manualData.actualBillAmount ?? this.originalRecord.actualBillAmount ?? 0,
        kvaDemandCharges: this.manualData.kvaDemandCharges ?? this.originalRecord.kvaDemandCharges ?? 0,
        actualKwhFromBill: this.manualData.actualKwhFromBill ?? this.originalRecord.actualKwhFromBill ?? 0,
        timeOfUseUnits: this.manualData.timeOfUseUnits || this.getTimeOfUseUnitsFrom(this.originalRecord) || null,
        timeOfUseDemand: this.manualData.timeOfUseDemand || this.getTimeOfUseDemandFrom(this.originalRecord) || null,
        oilSurchargeRate: this.manualData.oilSurchargeRate ?? this.originalRecord.oilSurchargeRate ?? 0,
        notes: this.manualData.notes ?? this.originalRecord.notes ?? '',
      };
    },

    updatedRecord() {
      if (!this.originalRecord || !this.calculatedBill || !this.calculatedBill.calculatedCharges) return null;

      const variance = (this.manualData.actualBillAmount || 0) - this.displayedCalculatedAmount;
      const consumptionData = this.buildConsumptionDataForSave();
      const unitCostForBilling = this.calculateUnitCostForBilling(this.calculatedBill);
      const calculatedCharges = {
        ...this.calculatedBill.calculatedCharges,
        totalCalculated: this.isTimeOfUseMode
          ? calculateTimeOfUseTotalCalculated(this.calculatedBill)
          : this.calculatedBill.calculatedCharges?.totalCalculated,
      };

      return {
        ...this.originalRecord,
        billingPeriod: consumptionData?.billingPeriod || this.originalRecord.billingPeriod,
        consumptionData,
        kvaDemand: this.effectiveKvaDemand,
        kvaDemandCharges: this.effectiveKvaDemandCharges,
        actualBillAmount: this.manualData.actualBillAmount || 0,
        actualKwhFromBill: this.manualData.actualKwhFromBill || 0,
        calculatedCharges,
        timeOfUseUnits: this.manualData.timeOfUseUnits || consumptionData?.touBreakdown || {},
        timeOfUseDemand: this.manualData.timeOfUseDemand || consumptionData?.demandBreakdown || {},
        oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
        serviceCharge: this.calculatedBill.calculatedCharges?.SERVICE_CHARGE || this.originalRecord.serviceCharge || 0,
        unitCostForBilling,
        calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : this.billingMode,
        variance,
        ratesUsed: this.calculatedBill.ratesUsed || [],
        notes: this.manualData.notes || '',
        updatedAt: new Date(),
      };
    },

    billBreakdownData() {
      if (!this.calculatedBill || !this.consumptionData) return null;

      const calculatedCharges = {
        ...this.calculatedBill.calculatedCharges,
        totalCalculated: this.isTimeOfUseMode
          ? calculateTimeOfUseTotalCalculated(this.calculatedBill)
          : this.calculatedBill.calculatedCharges?.totalCalculated,
      };

      return {
        billingPeriod: this.consumptionData.billingPeriod,
        consumptionData: this.buildConsumptionDataForSave(),
        kvaDemand: this.effectiveKvaDemand,
        kvaDemandCharges: this.effectiveKvaDemandCharges,
        actualBillAmount: this.manualData.actualBillAmount || 0,
        actualKwhFromBill: this.manualData.actualKwhFromBill || 0,
        calculatedCharges,
        timeOfUseUnits: this.manualData.timeOfUseUnits || this.consumptionData?.touBreakdown || {},
        timeOfUseDemand: this.manualData.timeOfUseDemand || this.consumptionData?.demandBreakdown || {},
        oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
        serviceCharge: this.calculatedBill.calculatedCharges?.SERVICE_CHARGE || this.originalRecord?.serviceCharge || 0,
        calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : this.billingMode,
        unitCostForBilling: this.calculateUnitCostForBilling(this.calculatedBill),
        variance: (this.manualData.actualBillAmount || 0) - this.displayedCalculatedAmount,
        ratesUsed: this.calculatedBill.ratesUsed || [],
      };
    },

    shouldUseBillingUnitCost() {
      return this.isTimeOfUseMode || this.calculatedBill?.calculationMode === 'TIME_OF_USE';
    },

    stepNumber() {
      return Number(this.currentStep || 1);
    },

    billingMode() {
      return resolveBillingMode({
        activeCategories: this.costCategories,
        record: this.originalRecord,
        consumptionData: this.consumptionData,
        manualData: this.manualData,
        calculatedBill: this.calculatedBill,
      });
    },

    isTimeOfUseMode() {
      return isTimeOfUseBillingMode(this.billingMode);
    },

    usesCalculatedDemandCharge() {
      const calculatedCharges = this.calculatedBill?.calculatedCharges || this.originalRecord?.calculatedCharges || {};
      return Object.prototype.hasOwnProperty.call(calculatedCharges, 'KVA_DEMAND_CHARGE')
        || Object.prototype.hasOwnProperty.call(calculatedCharges, 'KVA_PER_UNIT_CHARGE');
    },

    timeOfUseTotalDemand() {
      const timeOfUseDemand = this.manualData.timeOfUseDemand || this.consumptionData?.demandBreakdown || {};
      return Object.values(timeOfUseDemand).reduce((sum, line) => (
        sum + (parseFloat(line?.kw) || 0)
      ), 0);
    },

    timeOfUseDemandChargeTotal() {
      const timeOfUseDemand = this.manualData.timeOfUseDemand || this.consumptionData?.demandBreakdown || {};
      return Object.values(timeOfUseDemand).reduce((sum, line) => {
        const kw = Math.max(parseFloat(line?.kw) || 0, 0);
        const rate = parseFloat(line?.rate) || 0;
        return sum + (kw * rate);
      }, 0);
    },

    shouldSplitDemandByTouPeriod() {
      return appConfig.getBillingCapabilities().splitDemandByTouPeriod === true;
    },

    effectiveKvaDemand() {
      return this.isTimeOfUseMode && this.shouldSplitDemandByTouPeriod
        ? this.timeOfUseTotalDemand
        : (parseFloat(this.manualData.kvaDemand) || 0);
    },

    effectiveKvaDemandCharges() {
      if (this.isTimeOfUseMode && this.shouldSplitDemandByTouPeriod) {
        return this.timeOfUseDemandChargeTotal;
      }

      if (this.usesCalculatedDemandCharge) {
        const calculatedCharges = this.calculatedBill?.calculatedCharges || this.originalRecord?.calculatedCharges || {};
        return parseFloat(calculatedCharges.KVA_DEMAND_CHARGE || calculatedCharges.KVA_PER_UNIT_CHARGE || this.manualData.kvaDemandCharges || 0) || 0;
      }

      return parseFloat(this.manualData.kvaDemandCharges) || 0;
    },

    totalConsumptionForCalculation() {
      if (this.isTimeOfUseMode) {
        const timeOfUseUnits = this.manualData.timeOfUseUnits || this.consumptionData?.touBreakdown || {};
        const timeOfUseTotal = Object.values(timeOfUseUnits).reduce((sum, line) => (
          sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0)
        ), 0);

        if (timeOfUseTotal > 0) {
          return timeOfUseTotal;
        }
      }

      const directTotal = parseFloat(this.consumptionData?.totalConsumption || this.consumptionData?.total_consumption);
      if (!Number.isNaN(directTotal) && directTotal > 0) {
        return directTotal;
      }

      const timeOfUseUnits = this.manualData.timeOfUseUnits || this.consumptionData?.touBreakdown || {};
      const timeOfUseTotal = Object.values(timeOfUseUnits).reduce((sum, line) => sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0), 0);

      if (timeOfUseTotal > 0) {
        return timeOfUseTotal;
      }

      return parseFloat(this.manualData.actualKwhFromBill) || 0;
    },

    displayedCalculatedAmount() {
      if (!this.calculatedBill) return 0;
      if (!this.shouldUseBillingUnitCost) {
        return parseFloat(this.calculatedBill.calculatedCharges?.totalCalculated) || 0;
      }

      return calculateTimeOfUseTotalCalculated(this.calculatedBill);
    },
  },

  async created() {
    await this.loadRecord();
  },

  watch: {
    currentStep(step) {
      if (step === '3' && (!this.calculatedBill || this.needsRecalculation)) {
        this.scheduleRecalculateBill(0);
      }
    },
  },

  beforeDestroy() {
    if (this.recalculateTimer) {
      clearTimeout(this.recalculateTimer);
      this.recalculateTimer = null;
    }
  },

  methods: {
    ...mapActions('billing', [
      'fetchBillingRecordForEdit',
      'updateBillingRecord',
      'calculateBill',
      'clearError',
    ]),

    getCachedRecordForEdit(id) {
      return this.$store.getters['billing/getBillingRecordForEdit'](id)
        || this.$store.getters['billing/getBillingRecordById'](id)
        || null;
    },

    applyRecordToDraft(record) {
      this.originalRecord = record;
      this.consumptionData = this.buildRecordConsumptionData(record);
      this.manualData = this.buildManualDataFromRecord(record);
    },

    getTimeOfUseUnitsFrom(data = {}) {
      return data?.timeOfUseUnits
        || data?.consumptionData?.touBreakdown
        || data?.touBreakdown
        || {};
    },

    getTimeOfUseDemandFrom(data = {}) {
      return data?.timeOfUseDemand
        || data?.consumptionData?.demandBreakdown
        || data?.demandBreakdown
        || {};
    },

    buildRecordConsumptionData(record) {
      if (!record?.consumptionData) {
        return null;
      }

      const source = record.consumptionData;
      const timeOfUseUnits = this.getTimeOfUseUnitsFrom(record);
      const timeOfUseDemand = this.getTimeOfUseDemandFrom(record);
      const timeOfUseTotal = Object.values(timeOfUseUnits).reduce((sum, line) => sum + (parseFloat(line?.units) || parseFloat(line?.difference) || 0), 0);
      const totalConsumption = parseFloat(source.totalConsumption || source.total_consumption) || timeOfUseTotal || 0;

      return {
        ...source,
        totalConsumption,
        billingPeriod: record.billingPeriod || source.billingPeriod,
        dataSource: source.dataSource || 'manual',
        timeOfUseUnits,
        touBreakdown: this.getComparableTimeOfUseUnits(timeOfUseUnits),
        demandBreakdown: this.getComparableTimeOfUseDemand(timeOfUseDemand),
      };
    },

    buildManualDataFromRecord(record) {
      return {
        kvaDemand: parseFloat(record?.kvaDemand) || 0,
        actualBillAmount: parseFloat(record?.actualBillAmount) || 0,
        kvaDemandCharges: parseFloat(record?.kvaDemandCharges) || 0,
        actualKwhFromBill: parseFloat(record?.actualKwhFromBill) || 0,
        timeOfUseUnits: this.getTimeOfUseUnitsFrom(record) || null,
        timeOfUseDemand: this.getTimeOfUseDemandFrom(record) || null,
        oilSurchargeRate: parseFloat(record?.oilSurchargeRate) || 0,
        notes: record?.notes || '',
      };
    },

    buildCalculatedBillFromRecord(record) {
      if (!record?.calculatedCharges || !record.calculatedCharges.totalCalculated) {
        return null;
      }

      const consumptionData = this.buildRecordConsumptionData(record);
      const calculatedBill = {
        billingPeriod: record.billingPeriod,
        consumptionData,
        kvaDemand: parseFloat(record.kvaDemand) || 0,
        calculatedCharges: record.calculatedCharges,
        subtotal: getTimeOfUseSubtotalBasis(record),
        actualBillAmount: parseFloat(record.actualBillAmount) || 0,
        variance: parseFloat(record.variance) || 0,
        ratesUsed: record.ratesUsed || [],
        calculationMode: record.calculationMode || this.billingMode,
        unitCostForBilling: parseFloat(record.unitCostForBilling) || 0,
        createdBy: record.createdBy || 'operator',
        createdAt: record.createdAt || new Date(),
      };

      return {
        ...calculatedBill,
        unitCostForBilling: calculatedBill.unitCostForBilling || this.calculateUnitCostForBilling(calculatedBill),
      };
    },

    normalizeConsumptionDraft(data) {
      if (!data) {
        return null;
      }

      const nextConsumptionData = data.consumptionData || data;
      const nextBillingPeriod = data.billingPeriod || nextConsumptionData.billingPeriod || this.originalRecord?.billingPeriod;
      const timeOfUseUnits = this.getTimeOfUseUnitsFrom(nextConsumptionData);
      const timeOfUseDemand = this.getTimeOfUseDemandFrom(nextConsumptionData);

      return {
        ...nextConsumptionData,
        billingPeriod: nextBillingPeriod,
        timeOfUseUnits,
        touBreakdown: timeOfUseUnits,
        demandBreakdown: timeOfUseDemand,
      };
    },

    normalizeManualDraft(data) {
      const kvaDemand = parseFloat(data.kvaDemand);
      const actualBillAmount = parseFloat(data.actualBillAmount);
      const kvaDemandCharges = parseFloat(data.kvaDemandCharges);
      const actualKwhFromBill = parseFloat(data.actualKwhFromBill);

      return {
        kvaDemand: Number.isNaN(kvaDemand) ? 0 : kvaDemand,
        actualBillAmount: Number.isNaN(actualBillAmount) ? 0 : actualBillAmount,
        kvaDemandCharges: Number.isNaN(kvaDemandCharges) ? 0 : kvaDemandCharges,
        actualKwhFromBill: Number.isNaN(actualKwhFromBill) ? 0 : actualKwhFromBill,
        timeOfUseUnits: data.timeOfUseUnits
          || this.manualData.timeOfUseUnits,
        timeOfUseDemand: data.timeOfUseDemand
          || this.manualData.timeOfUseDemand,
        oilSurchargeRate: parseFloat(data.oilSurchargeRate) || 0,
        notes: data.notes || '',
      };
    },

    areDraftValuesEqual(left, right) {
      return JSON.stringify(left || null) === JSON.stringify(right || null);
    },

    buildComparableConsumptionDraft(data) {
      if (!data) {
        return null;
      }

      const billingPeriod = data.billingPeriod || {};
      const timeOfUseUnits = this.getTimeOfUseUnitsFrom(data);
      const timeOfUseDemand = this.getTimeOfUseDemandFrom(data);

      return {
        totalConsumption: parseFloat(data.totalConsumption || data.total_consumption) || 0,
        initialReading: data.initialReading ?? null,
        finalReading: data.finalReading ?? null,
        billingPeriod: {
          startDate: billingPeriod.startDate ? new Date(billingPeriod.startDate).getTime() : null,
          endDate: billingPeriod.endDate ? new Date(billingPeriod.endDate).getTime() : null,
        },
        touBreakdown: timeOfUseUnits,
        demandBreakdown: timeOfUseDemand,
      };
    },

    areConsumptionDraftsEqual(left, right) {
      return this.areDraftValuesEqual(
        this.buildComparableConsumptionDraft(left),
        this.buildComparableConsumptionDraft(right),
      );
    },

    getComparableTimeOfUseUnits(units = {}) {
      return Object.keys(units || {}).sort().reduce((normalized, key) => {
        const line = units[key] || {};
        const explicitUnits = parseFloat(line.units);
        const explicitDifference = parseFloat(line.difference);
        const finalReading = parseFloat(line.finalReading);
        const initialReading = parseFloat(line.initialReading);
        const calculatedDifference = !Number.isNaN(finalReading) && !Number.isNaN(initialReading)
          ? Math.max(finalReading - initialReading, 0)
          : NaN;
        let normalizedUnits = 0;

        if (!Number.isNaN(explicitUnits)) {
          normalizedUnits = Math.max(explicitUnits, 0);
        } else if (!Number.isNaN(explicitDifference)) {
          normalizedUnits = Math.max(explicitDifference, 0);
        } else if (!Number.isNaN(calculatedDifference)) {
          normalizedUnits = calculatedDifference;
        }

        normalized[key] = {
          units: normalizedUnits,
          rate: parseFloat(line.rate) || 0,
        };

        return normalized;
      }, {});
    },

    getComparableTimeOfUseDemand(demand = {}) {
      return Object.keys(demand || {}).sort().reduce((normalized, key) => {
        const line = demand[key] || {};
        normalized[key] = {
          kw: parseFloat(line.kw) || 0,
          rate: parseFloat(line.rate) || 0,
        };
        return normalized;
      }, {});
    },

    buildComparableManualDraft(data) {
      if (!data) {
        return null;
      }

      return {
        kvaDemand: parseFloat(data.kvaDemand) || 0,
        actualBillAmount: parseFloat(data.actualBillAmount) || 0,
        kvaDemandCharges: parseFloat(data.kvaDemandCharges) || 0,
        actualKwhFromBill: parseFloat(data.actualKwhFromBill) || 0,
        timeOfUseUnits: this.getComparableTimeOfUseUnits(data.timeOfUseUnits || {}),
        timeOfUseDemand: this.getComparableTimeOfUseDemand(data.timeOfUseDemand || {}),
        oilSurchargeRate: parseFloat(data.oilSurchargeRate) || 0,
        notes: data.notes || '',
      };
    },

    areManualDraftsEqual(left, right) {
      return this.areDraftValuesEqual(
        this.buildComparableManualDraft(left),
        this.buildComparableManualDraft(right),
      );
    },

    markDraftForRecalculation() {
      this.needsRecalculation = true;
      this.calculatedBill = null;
    },

    async loadRecord() {
      // Validate ID prop
      if (!this.id || this.id.trim() === '') {
        console.error('Invalid billing record ID:', this.id);
        this.$router.push('/billing-history');
        this.showMessage({
          type: 'error',
          message: 'Invalid billing record ID',
        });
        return;
      }

      try {
        const record = this.getCachedRecordForEdit(this.id) || await this.fetchBillingRecordForEdit(this.id);
        if (!record) {
          console.error('Billing record not found for ID:', this.id);
          this.$router.push('/billing-history');
          this.showMessage({
            type: 'error',
            message: 'Billing record not found',
          });
          return;
        }

        this.applyRecordToDraft(record);
        this.calculatedBill = this.buildCalculatedBillFromRecord(record);
        this.needsRecalculation = !this.calculatedBill;
      } catch (error) {
        console.error('Error loading record for edit:', error);
        this.showMessage({
          type: 'error',
          message: 'Failed to load billing record for editing',
        });
        // Don't redirect on error, let user try again
      }
    },

    async recalculateBill() {
      if (this.recalculateInFlight) {
        this.recalculateQueued = true;
        return;
      }

      // Validate required data before calculation
      if (!this.consumptionData
          || !this.consumptionData.billingPeriod
          || !this.consumptionData.billingPeriod.startDate
          || this.effectiveKvaDemand < 0) {
        return;
      }

      this.recalculateInFlight = true;

      try {
        // Create a clean copy of consumption data to ensure no reference issues
        const cleanConsumptionData = {
          totalConsumption: this.totalConsumptionForCalculation,
          initialReading: this.consumptionData.initialReading,
          finalReading: this.consumptionData.finalReading,
          billingPeriod: this.consumptionData.billingPeriod,
          hourlyReadings: this.consumptionData.hourlyReadings || [],
          touBreakdown: this.manualData.timeOfUseUnits || this.consumptionData.touBreakdown || {},
          demandBreakdown: this.getDemandLinesForCalculation(),
        };

        const result = await this.calculateBill({
          consumptionData: cleanConsumptionData,
          kvaDemand: this.effectiveKvaDemand,
          billingDate: new Date(this.consumptionData.billingPeriod.endDate || this.consumptionData.billingPeriod.startDate),
          billingMode: this.billingMode,
          tariffMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : 'STANDARD',
          tariffData: this.buildTariffData(),
        });

        this.calculatedBill = {
          ...result,
          calculationMode: this.isTimeOfUseMode ? 'TIME_OF_USE' : (result.calculationMode || this.billingMode),
          unitCostForBilling: this.calculateUnitCostForBilling(result),
        };
        this.needsRecalculation = false;
      } catch (error) {
        console.error('Error recalculating bill:', error);
        this.showMessage({
          type: 'error',
          message: `Failed to recalculate bill: ${error.message || 'Unknown error'}`,
        });
      } finally {
        this.recalculateInFlight = false;

        if (this.recalculateQueued) {
          this.recalculateQueued = false;
          this.scheduleRecalculateBill(0);
        }
      }
    },

    onConsumptionDataRetrieved(data) {
      if (!data) {
        return;
      }

      const nextConsumptionData = this.normalizeConsumptionDraft(data);
      const consumptionChanged = !this.areConsumptionDraftsEqual(this.consumptionData, nextConsumptionData);

      this.consumptionData = nextConsumptionData;

      const timeOfUseUnits = this.getTimeOfUseUnitsFrom(nextConsumptionData);
      const timeOfUseDemand = this.getTimeOfUseDemandFrom(nextConsumptionData);
      const nextManualData = {
        ...this.manualData,
        timeOfUseUnits: Object.keys(timeOfUseUnits || {}).length ? timeOfUseUnits : this.manualData.timeOfUseUnits,
        timeOfUseDemand: Object.keys(timeOfUseDemand || {}).length ? timeOfUseDemand : this.manualData.timeOfUseDemand,
      };
      const manualChanged = !this.areManualDraftsEqual(this.manualData, nextManualData);

      this.manualData = nextManualData;

      if (consumptionChanged || manualChanged) {
        this.markDraftForRecalculation();
      }
    },

    onManualDataUpdated(data) {
      if (!data) {
        return;
      }

      const nextManualData = this.normalizeManualDraft(data);
      const manualChanged = !this.areManualDraftsEqual(this.manualData, nextManualData);

      this.manualData = nextManualData;

      if (manualChanged) {
        this.markDraftForRecalculation();
      }
    },

    scheduleRecalculateBill(delay = 450) {
      if (this.recalculateTimer) {
        clearTimeout(this.recalculateTimer);
      }

      this.recalculateTimer = setTimeout(() => {
        this.recalculateTimer = null;
        this.recalculateBill();
      }, delay);
    },

    buildTariffData() {
      if (!this.isTimeOfUseMode) {
        return null;
      }

      return {
        unitLines: this.manualData.timeOfUseUnits || this.consumptionData?.touBreakdown || {},
        demandLines: this.getDemandLinesForCalculation(),
        oilSurchargeRate: this.manualData.oilSurchargeRate || 0,
      };
    },

    calculateUnitCostForBilling() {
      if (!this.isTimeOfUseMode) {
        return 0;
      }

      return calculateTimeOfUseBillingRate(this.calculatedBill);
    },

    buildConsumptionDataForSave() {
      if (!this.consumptionData) {
        return this.originalRecord?.consumptionData || null;
      }

      if (!this.isTimeOfUseMode) {
        return this.consumptionData;
      }

      const timeOfUseUnits = this.manualData.timeOfUseUnits || this.consumptionData?.touBreakdown || {};
      const timeOfUseDemand = this.shouldSplitDemandByTouPeriod
        ? (this.manualData.timeOfUseDemand || this.consumptionData?.demandBreakdown || {})
        : {};

      return {
        ...this.consumptionData,
        totalConsumption: this.totalConsumptionForCalculation,
        touBreakdown: timeOfUseUnits,
        demandBreakdown: timeOfUseDemand,
      };
    },

    getDemandLinesForCalculation() {
      if (this.shouldSplitDemandByTouPeriod) {
        return this.manualData.timeOfUseDemand || this.consumptionData?.demandBreakdown || {};
      }

      const kvaDemand = parseFloat(this.manualData.kvaDemand) || 0;
      return kvaDemand > 0
        ? { onPeak: { kw: kvaDemand, categoryCode: 'ON_PEAK_DEMAND_CHARGE' } }
        : {};
    },

    async onSaveSuccess(updatedRecord) {
      if (updatedRecord) {
        this.applyRecordToDraft(updatedRecord);
        this.calculatedBill = this.buildCalculatedBillFromRecord(updatedRecord);
        this.needsRecalculation = false;
      }
      this.showSuccessDialog = true;
    },

    onSaveError(error) {
      this.showMessage({
        type: 'error',
        message: error.message || 'Failed to update billing record',
      });
    },

    goToReviewStep() {
      if (this.currentStep !== '3') {
        this.currentStep = '3';
      }
      if (!this.calculatedBill || this.needsRecalculation) {
        this.scheduleRecalculateBill(0);
      }
      this.editStep = 2;
    },

    nextStep() {
      if (this.stepNumber >= 4) {
        return;
      }

      this.currentStep = String(this.stepNumber + 1);
    },

    previousStep() {
      if (this.stepNumber > 1) {
        this.currentStep = String(this.stepNumber - 1);
      }
    },

    cancelEdit() {
      this.$router.go(-1); // Go back to previous page
    },

    goToDetail() {
      if (!this.originalRecord) {
        this.goToHistory();
        return;
      }
      const recordId = this.originalRecord._id || this.originalRecord.id;
      this.$router.push(`/billing-history/${recordId}`);
    },

    goToHistory() {
      this.$router.push('/billing-history');
    },

    showMessage(message) {
      this.$emit('show-message', message);
    },

    formatDateTime(date) {
      if (!date) return 'N/A';
      return new Date(date).toLocaleString();
    },
  },
};
</script>

<style scoped>
/* no custom styles needed */
</style>
