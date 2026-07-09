<template>
  <v-card>
    <v-card-title>
      <v-icon left>mdi-form-textbox</v-icon>
      Manual Data Entry
    </v-card-title>

    <v-card-text>
      <v-form ref="form" v-model="valid">
        <v-row>
          <!-- kVA Demand Input (Electricity Mode Only) -->
          <v-col cols="12" md="6" v-if="!isDGMode && !isThailandMode">
            <v-text-field
              v-model.number="formData.kvaDemand"
              label="kVA Demand"
              :type="inputConfig.kvaDemand.type"
              :step="inputConfig.kvaDemand.step"
              :min="inputConfig.kvaDemand.min"
              prepend-icon="mdi-flash"
              :suffix="inputConfig.kvaDemand.suffix"
              :rules="kvaDemandRules"
              outlined
              @input="validateAndEmit"
            />
          </v-col>

          <!-- Actual Bill Amount Input (Electricity Mode Only) -->
          <v-col cols="12" md="6" v-if="!isDGMode">
            <v-text-field
              v-model.number="formData.actualBillAmount"
              label="Actual Bill Amount"
              :type="inputConfig.actualBillAmount.type"
              :step="inputConfig.actualBillAmount.step"
              :min="inputConfig.actualBillAmount.min"
              prepend-icon="mdi-currency-usd"
              :suffix="$currencySymbol"
              :rules="actualBillAmountRules"
              outlined
              @input="validateAndEmit"
            />
          </v-col>

          <!-- Actual kWh from Bill Input (Electricity Mode Only) -->
          <v-col cols="12" md="6" v-if="!isDGMode">
            <v-text-field
              v-model.number="formData.actualKwhFromBill"
              label="Actual kWh from Bill"
              type="number"
              step="0.1"
              min="0"
              prepend-icon="mdi-file-document-outline"
              suffix="kWh"
              :rules="actualKwhRules"
              outlined
              hint="Enter the kWh consumption shown on the physical electricity bill"
              persistent-hint
              @input="validateAndEmit"
            />
          </v-col>

          <!-- kVA Demand Charges Input -->
          <v-col
          cols="12"
          md="6"
          v-if="showManualKvaDemandCharges">
            <v-text-field
              v-model.number="formData.kvaDemandCharges"
              label="kVA Demand Charges"
              type="number"
              step="0.01"
              min="0"
              prepend-icon="mdi-currency-usd"
              :suffix="$currencySymbol"
              :rules="nonNegativeRules"
              outlined
              @input="validateAndEmit"
            />
          </v-col>

          <!-- Diesel Consumption Input (DG Mode Only) -->
          <v-col cols="12" md="6" v-if="isDGMode">
            <v-text-field
              v-model.number="formData.dieselConsumption"
              label="Diesel Consumption"
              :type="inputConfig.dieselConsumption.type"
              :step="inputConfig.dieselConsumption.step"
              :min="inputConfig.dieselConsumption.min"
              prepend-icon="mdi-gas-station"
              :suffix="inputConfig.dieselConsumption.suffix"
              :rules="dieselConsumptionRules"
              outlined
              @input="validateAndEmit"
            />
          </v-col>

          <!-- Running Hours Input (DG Mode Only) -->
          <v-col cols="12" md="6" v-if="isDGMode">
            <v-text-field
              v-model.number="formData.runningHours"
              label="Running Hours"
              :type="inputConfig.runningHours.type"
              :step="inputConfig.runningHours.step"
              :min="inputConfig.runningHours.min"
              prepend-icon="mdi-clock-outline"
              :suffix="inputConfig.runningHours.suffix"
              :rules="runningHoursRules"
              outlined
              @input="validateAndEmit"
            />
          </v-col>
        </v-row>

        <!-- Additional Information Section -->
        <v-row>
          <v-col cols="12">
            <v-textarea
              v-model="formData.notes"
              label="Notes (Optional)"
              prepend-icon="mdi-note-text"
              rows="3"
              outlined
              :counter="inputConfig.notes.counter"
              :rules="notesRules"
              @input="validateAndEmit"
            />
          </v-col>
        </v-row>

        <!-- Thailand Demand and Adjustments -->
        <template v-if="!isDGMode && isThailandMode">
          <v-divider class="my-4" />

          <div class="text-subtitle-1 font-weight-medium mb-3">
            <v-icon left color="info">mdi-flash</v-icon>
            MAXIMUM DEMAND
          </div>
          <v-alert type="info" dense outlined>
            Demand charges are calculated from the final demand values and the configured rates.
          </v-alert>

          <v-row>
            <v-col cols="12">
              <v-card outlined class="thailand-demand-card">
                <v-card-text class="pt-0">
                  <v-simple-table class="thailand-demand-table">
                    <template #default>
                      <thead>
                        <tr>
                          <th class="text-left">Demand Charges</th>
                          <th class="text-center">Final</th>
                          <th class="text-center">Total</th>
                          <th class="text-center">Demand Charges</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="line in thailandDemandLines"
                          :key="line.key"
                        >
                          <td class="unit-label-cell">
                            <div class="font-weight-medium">
                              {{ line.label }}
                            </div>
                            <div class="caption text--secondary">
                              @B{{ formatThailandRate(line.rate) }} / KW
                            </div>
                          </td>
                          <td>
                            <v-text-field
                              v-model.number="formData.thailandDemand[line.key].kw"
                              type="number"
                              step="0.01"
                              min="0"
                              outlined
                              dense
                              hide-details
                              class="thailand-table-input"
                              @input="validateAndEmit"
                            />
                          </td>
                          <td class="text-center font-weight-bold">
                            {{ formatThailandDemandTotal(line.key) }}
                          </td>
                          <td class="text-center font-weight-bold">
                            {{ formatThailandDemandCharge(line.key) }}
                          </td>
                        </tr>
                      </tbody>
                    </template>
                  </v-simple-table>

                  <v-divider class="my-4" />

                  <v-row align="center" class="thailand-total-row">
                    <v-col cols="12" md="8" class="py-0">
                      <div class="text-subtitle-2 font-weight-medium">
                        Maximum demand is captured in the final column above.
                      </div>
                      <div class="caption text--secondary">
                        On peak, off peak, and Sunday max demand are included.
                      </div>
                    </v-col>
                    <v-col cols="12" md="4" class="py-0 text-md-right">
                      <div class="thailand-total-chip">
                        TOTAL DEMAND CHARGES
                      </div>
                      <div class="text-h6 font-weight-bold mt-2">
                        {{ formattedThailandDemandChargeTotal }} {{$currencySymbol}}
                      </div>
                    </v-col>
                  </v-row>
                </v-card-text>
              </v-card>
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="12">
              <v-alert type="info" dense outlined class="mb-4">
                Oil surcharge is pulled automatically from master
                data and applied using the formula
                <strong>total consumption units × rate</strong>.
                Billing unit cost is calculated automatically
                from the final subtotal and total consumption units,
                so you do not need to enter it manually.
                <span v-if="formattedOilSurchargeRate">
                  Current oil surcharge rate:
                  <strong>{{ formattedOilSurchargeRate }} {{ $currencySymbol }}/kWh</strong>
                </span>
              </v-alert>
            </v-col>
          </v-row>
        </template>

        <!-- Form Validation Status -->
        <v-row v-if="showValidationStatus">
          <v-col cols="12">
            <v-alert
              :type="valid ? 'success' : 'warning'"
              outlined
              dense
            >
              <div v-if="valid">
                <v-icon left>mdi-check-circle</v-icon>
                All required fields are valid
              </div>
              <div v-else>
                <v-icon left>mdi-alert-circle</v-icon>
                Please complete all required fields correctly
              </div>
            </v-alert>
          </v-col>
        </v-row>

        <!-- Form Summary -->
        <v-row
        v-if="valid && ((isDGMode && (formData.dieselConsumption > 0
        || formData.runningHours > 0))
        || (!isDGMode && (formData.kvaDemand >= 0
        || formData.actualBillAmount > 0)))">
          <v-col cols="12">
            <v-card outlined class="mt-2">
              <v-card-title class="subtitle-1">
                <v-icon left color="info">mdi-information</v-icon>
                Entry Summary
              </v-card-title>

              <v-card-text>
                <v-row>
                  <!-- Electricity Mode Summary -->
                  <template v-if="!isDGMode">
                    <v-col cols="12" md="6" v-if="formData.kvaDemand > 0">
                      <div class="text-subtitle-2">kVA Demand</div>
                      <div class="text-h6 primary--text">{{ formattedKvaDemand }} kVA</div>
                    </v-col>

                    <v-col cols="12" md="6" v-if="formData.actualBillAmount > 0">
                      <div class="text-subtitle-2">Actual Bill Amount</div>
                      <div class="text-h6 success--text">
                        {{ formattedActualAmount }} {{$currencySymbol}}</div>
                    </v-col>

                    <v-col cols="12" md="6"
                    v-if="showManualKvaDemandCharges && formData.kvaDemandCharges > 0">
                      <div class="text-subtitle-2">kVA Demand Charges</div>
                      <div class="text-h6 info--text">
                        {{ formattedKvaDemandCharges }} {{$currencySymbol}}</div>
                    </v-col>

                    <v-col cols="12" md="6" v-if="formData.actualKwhFromBill > 0">
                      <div class="text-subtitle-2">Actual kWh from Bill</div>
                      <div class="text-h6 info--text">{{ formattedActualKwh }} kWh</div>
                    </v-col>
                  </template>

                  <!-- DG Mode Summary -->
                  <template v-if="isDGMode">
                    <v-col cols="12" md="6" v-if="formData.dieselConsumption > 0">
                      <div class="text-subtitle-2">Diesel Consumption</div>
                      <div class="text-h6 primary--text">
                        {{ formattedDieselConsumption }} Litres
                      </div>
                    </v-col>

                    <v-col cols="12" md="6" v-if="formData.runningHours > 0">
                      <div class="text-subtitle-2">Running Hours</div>
                      <div class="text-h6 success--text">{{ formattedRunningHours }} Hours</div>
                    </v-col>
                  </template>
                </v-row>

                <v-row v-if="formData.notes">
                  <v-col cols="12">
                    <div class="text-subtitle-2">Notes</div>
                    <div class="text-body-2">{{ formData.notes }}</div>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>

    <v-card-actions>
      <v-spacer />
      <v-btn
        color="grey"
        text
        @click="resetForm"
      >
        Reset
      </v-btn>
      <v-btn
        color="primary"
        :disabled="!valid"
        @click="submitForm"
      >
        <v-icon left>mdi-check</v-icon>
        Confirm Entry
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { VALIDATION_RULES, INPUT_CONFIG } from '../../config/validationConfig';
import { RateMasterService } from '../../services';
import costCategoryMixin from '../../mixins/costCategoryMixin';
import {
  buildThailandDemandLines,
  buildThailandUnitLines,
  getActiveChargeCodes,
} from '../../utils/chargeMaster';
import { resolveBillingMode, isTimeOfUseBillingMode } from '../../utils/billingMode';

const MANUAL_KVA_DEMAND_CHARGE_CODES = [
  'KVA_DEMAND_CHARGES',
  'MANUAL_KVA_DEMAND_CHARGES',
];

export default {
  name: 'ManualDataEntryForm',
  mixins: [costCategoryMixin],

  props: {
    editMode: {
      type: Boolean,
      default: false,
    },
    initialData: {
      type: Object,
      default: () => ({
        kvaDemand: 0,
        actualBillAmount: 0,
        kvaDemandCharges: 0,
        actualKwhFromBill: 0,
        notes: '',
        // DG specific fields
        dieselConsumption: 0,
        runningHours: 0,
      }),
    },
    showValidationStatus: {
      type: Boolean,
      default: true,
    },
    consumptionData: {
      type: Object,
      default: null,
    },
    billingPeriod: {
      type: Object,
      default: null,
    },
    // New prop to indicate DG mode
    isDGMode: {
      type: Boolean,
      default: false,
    },
  },

  data() {
    return {
      valid: false,
      formData: {
        kvaDemand: 0,
        actualBillAmount: 0,
        kvaDemandCharges: 0,
        actualKwhFromBill: 0,
        notes: '',
        // DG specific fields
        dieselConsumption: 0,
        runningHours: 0,
        thailandUnits: this.createThailandUnits(),
        thailandDemand: this.createThailandDemand(),
        oilSurchargeRate: 0,
      },
      // Use centralized validation rules
      kvaDemandRules: VALIDATION_RULES.kvaDemand(),
      actualBillAmountRules: VALIDATION_RULES.actualBillAmount(),
      actualKwhRules: [
        (v) => v >= 0 || 'Actual kWh must be 0 or greater',
        (v) => !Number.isNaN(parseFloat(v)) || 'Must be a valid number',
      ],
      nonNegativeRules: [
        (v) => v === '' || v === null || v === undefined || parseFloat(v) >= 0 || 'Must be 0 or greater',
        (v) => v === '' || v === null || v === undefined || !Number.isNaN(parseFloat(v)) || 'Must be a valid number',
      ],
      dieselConsumptionRules: VALIDATION_RULES.dieselConsumption(),
      runningHoursRules: VALIDATION_RULES.runningHours(),
      notesRules: VALIDATION_RULES.notes(),
      thailandDemandRatesLoadKey: '',
      thailandDemandRatesLoadingKey: '',
    };
  },

  computed: {
    // Get input configurations from centralized config
    inputConfig() {
      return INPUT_CONFIG;
    },

    billingMode() {
      return resolveBillingMode({
        activeCategories: this.costCategories,
        consumptionData: this.consumptionData,
        manualData: {
          thailandUnits: this.formData.thailandUnits,
          thailandDemand: this.formData.thailandDemand,
        },
      });
    },

    isThailandMode() {
      return isTimeOfUseBillingMode(this.billingMode);
    },

    showManualKvaDemandCharges() {
      const activeChargeCodes = getActiveChargeCodes(this.costCategories);
      return !this.isDGMode
        && !this.isThailandMode
        && activeChargeCodes.some((chargeCode) => (
          MANUAL_KVA_DEMAND_CHARGE_CODES.includes(chargeCode)
        ));
    },

    thailandUnitLines() {
      const lines = buildThailandUnitLines(this.costCategories);
      return lines.length ? lines : [
        {
          key: 'onPeak', categoryCode: 'ON_PEAK_UNIT_CHARGE', label: 'ON PEAK', rate: 4.1025,
        },
        {
          key: 'offPeak', categoryCode: 'OFF_PEAK_UNIT_CHARGE', label: 'OFF PEAK', rate: 2.5849,
        },
        {
          key: 'sunday', categoryCode: 'SUNDAY_UNIT_CHARGE', label: 'SAT/SUNDAY', rate: 2.5849,
        },
        {
          key: 'misc', categoryCode: 'MISC_UNIT_CHARGE', label: 'MISC UNITS', rate: 3.3437,
        },
      ];
    },

    thailandDemandLines() {
      const lines = buildThailandDemandLines(this.costCategories);
      const fallbackLines = [
        { key: 'onPeak', categoryCode: 'ON_PEAK_DEMAND_CHARGE', label: 'ON PEAK' },
        { key: 'offPeak', categoryCode: 'OFF_PEAK_DEMAND_CHARGE', label: 'OFF PEAK' },
        { key: 'sunday', categoryCode: 'SUNDAY_DEMAND_CHARGE', label: 'SUNDAY MAX DEMAND' },
      ];

      return (lines.length ? lines : fallbackLines).map((line) => ({
        ...line,
        rate: this.getThailandDemandRate(this.formData.thailandDemand?.[line.key]),
      }));
    },

    thailandTotalUnits() {
      return Object.entries(this.formData.thailandUnits || {})
        .reduce((sum, [key, line]) => sum + this.getThailandLineUnits(key, line), 0);
    },

    thailandMaxDemand() {
      return Object.values(this.formData.thailandDemand || {})
        .reduce((max, line) => Math.max(max, parseFloat(line.kw) || 0), 0);
    },

    thailandDemandChargeTotal() {
      return Object.entries(this.formData.thailandDemand || {})
        .reduce((sum, [key, line]) => sum + this.getThailandDemandCharge(key, line), 0);
    },

    thailandUnitChargeTotal() {
      return (this.formData.thailandUnits ? Object
        .entries(this.formData.thailandUnits) : []).reduce((sum, [key, line]) => {
        const lineUnits = this.getThailandLineUnits(key, line);
        const lineRate = this.getThailandLineRate(key, line);
        return sum + (lineUnits * lineRate);
      }, 0);
    },

    formattedKvaDemand() {
      return this.formData.kvaDemand
        ? parseFloat(this.formData.kvaDemand).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        : '0.00';
    },

    formattedActualAmount() {
      return this.formData.actualBillAmount
        ? parseFloat(this.formData.actualBillAmount).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        : '0.00';
    },

    formattedKvaDemandCharges() {
      const value = parseFloat(this.formData.kvaDemandCharges) || 0;

      return value > 0
        ? value.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        : '0.00';
    },

    formattedActualKwh() {
      return this.formData.actualKwhFromBill
        ? parseFloat(this.formData.actualKwhFromBill).toLocaleString('en-US', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
        : '0.0';
    },

    formattedThailandTotalUnits() {
      return this.thailandTotalUnits.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formattedThailandMaxDemand() {
      return this.thailandMaxDemand.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formattedThailandDemandChargeTotal() {
      return this.thailandDemandChargeTotal.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formattedOilSurchargeRate() {
      const rate = parseFloat(this.formData.oilSurchargeRate) || 0;
      return rate > 0
        ? rate.toLocaleString('en-US', {
          minimumFractionDigits: 4,
          maximumFractionDigits: 4,
        })
        : '';
    },

    formattedThailandUnitCharges() {
      return this.thailandUnitChargeTotal.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    // DG specific computed properties
    formattedDieselConsumption() {
      return this.formData.dieselConsumption
        ? parseFloat(this.formData.dieselConsumption).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
        : '0.00';
    },

    formattedRunningHours() {
      return this.formData.runningHours
        ? parseFloat(this.formData.runningHours).toLocaleString('en-US', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
        : '0.0';
    },
  },

  watch: {
    billingPeriod: {
      handler() {
        this.loadThailandDemandRates();
      },
      immediate: true,
    },
    isThailandMode: {
      handler(isThailandMode) {
        if (isThailandMode) {
          this.syncThailandMasterFields();
          this.loadThailandDemandRates();
        }
      },
      immediate: true,
    },
    costCategories: {
      handler() {
        if (this.isThailandMode) {
          this.syncThailandMasterFields();
          this.loadThailandDemandRates(true);
        }
      },
      deep: true,
    },
    initialData: {
      handler(newData) {
        if (newData && this.editMode) {
          if (this.isDGMode) {
            // DG mode - use DG specific fields
            this.formData = {
              kvaDemand: 0, // Not used in DG mode
              actualBillAmount: 0, // Not used in DG mode
              kvaDemandCharges: 0,
              actualKwhFromBill: 0, // Not used in DG mode
              dieselConsumption: newData.dieselConsumption || 0,
              runningHours: newData.runningHours || 0,
              notes: newData.notes || '',
            };
          } else {
            // Electricity mode - use electricity specific fields
            this.resetElectricityFormData({
              kvaDemand: newData.kvaDemand || 0,
              actualBillAmount: newData.actualBillAmount || 0,
              kvaDemandCharges: newData.kvaDemandCharges || 0,
              actualKwhFromBill: newData.actualKwhFromBill || 0,
              thailandUnits: this.normalizeThailandUnits(newData.thailandUnits || {}),
              thailandDemand: this.normalizeThailandDemand(newData.thailandDemand || {}),
              oilSurchargeRate: parseFloat(newData.oilSurchargeRate) || 0,
              notes: newData.notes || '',
            });
          }
          this.$nextTick(() => {
            if (this.$refs.form) {
              this.$refs.form.validate();
            }
          });
        } else if (newData) {
          // Non-edit mode - use all available data
          this.formData = { ...this.formData, ...newData };
          this.validateAndEmit();
        }
      },
      immediate: true,
      deep: true,
    },
  },

  beforeDestroy() {
    this.thailandDemandRatesLoadKey = '';
    this.thailandDemandRatesLoadingKey = '';
  },

  methods: {
    createThailandUnits() {
      return {
        onPeak: {
          initialReading: 0,
          finalReading: 0,
          difference: 0,
          units: 0,
          rate: 4.1025,
        },
        offPeak: {
          initialReading: 0,
          finalReading: 0,
          difference: 0,
          units: 0,
          rate: 2.5849,
        },
        sunday: {
          initialReading: 0,
          finalReading: 0,
          difference: 0,
          units: 0,
          rate: 2.5849,
        },
        misc: {
          initialReading: 0,
          finalReading: 0,
          difference: 0,
          units: 0,
          rate: 3.3437,
        },
      };
    },

    createThailandDemand() {
      return {
        onPeak: { kw: 0, rate: 0 },
        offPeak: { kw: 0, rate: 0 },
        sunday: { kw: 0, rate: 0 },
      };
    },

    async loadThailandDemandRates() {
      if (!this.isThailandMode || !this.billingPeriod || !RateMasterService?.getEffectiveRate) {
        return;
      }

      if (this.editMode && this.hasSavedThailandTariffData()) {
        return;
      }

      const billingDate = this.billingPeriod.endDate
        ? new Date(this.billingPeriod.endDate) : new Date();
      const loadKey = [
        this.billingPeriod.startDate || '',
        this.billingPeriod.endDate || '',
        this.billingMode,
      ].join('|');

      if (this.thailandDemandRatesLoadKey === loadKey
      || this.thailandDemandRatesLoadingKey === loadKey) {
        return;
      }

      this.thailandDemandRatesLoadingKey = loadKey;
      const rateCategories = {
        onPeak: ['THAILAND_ON_PEAK_DEMAND_CHARGE', 'ON_PEAK_DEMAND_CHARGE'],
        offPeak: ['THAILAND_OFF_PEAK_DEMAND_CHARGE', 'OFF_PEAK_DEMAND_CHARGE'],
        sunday: ['THAILAND_SUNDAY_DEMAND_CHARGE', 'SUNDAY_DEMAND_CHARGE'],
      };

      try {
        let allRates = null;
        const getAllRates = async () => {
          if (!allRates) {
            allRates = await RateMasterService.getAllRates();
          }

          return allRates;
        };

        const findFallbackRate = async (categoryCodes) => {
          const rates = await getAllRates();
          const billingTime = billingDate.getTime();
          const categoryCodeSet = new Set(categoryCodes);
          const matchingRates = rates
            .filter((rate) => {
              const costCategory = rate.costCategory || rate.cost_category;
              const isActive = rate.isActive !== false && rate.is_active !== false;
              return isActive && categoryCodeSet.has(costCategory);
            })
            .sort((a, b) => new Date(b.effectiveFrom || b.effective_from)
              - new Date(a.effectiveFrom || a.effective_from));

          const effectiveRate = matchingRates.find((rate) => {
            const effectiveFrom = new Date(rate.effectiveFrom || rate.effective_from);
            const effectiveTo = new Date(rate.effectiveTo || rate.effective_to);
            return effectiveFrom.getTime() <= billingTime
              && effectiveTo.getTime() >= billingTime;
          });
          const fallbackRates = effectiveRate
            ? [effectiveRate, ...matchingRates]
            : matchingRates;

          return fallbackRates.find((rate) => (
            (parseFloat(rate.rate) || 0) > 0
          )) || fallbackRates[0] || null;
        };

        const getEffectiveRateForCategories = async (categoryCodes) => {
          const rateMasters = await Promise.all(
            categoryCodes.map((categoryCode) => RateMasterService.getEffectiveRate(
              categoryCode,
              billingDate,
            )),
          );

          const rateCandidates = rateMasters.filter((rateMaster) => rateMaster
            && rateMaster.rate !== undefined
            && rateMaster.rate !== null);
          const effectiveRate = rateCandidates.find((rateMaster) => (
            (parseFloat(rateMaster.rate) || 0) > 0
          )) || rateCandidates[0];
          const rateMaster = effectiveRate || await findFallbackRate(categoryCodes);
          return rateMaster ? parseFloat(rateMaster.rate) || 0 : 0;
        };

        const ratePairs = await Promise.all(
          Object.entries(rateCategories).map(async ([key, categoryCodes]) => [
            key,
            await getEffectiveRateForCategories(categoryCodes),
          ]),
        );

        const rateMap = Object.fromEntries(ratePairs);
        const currentDemand = this.formData.thailandDemand || this.createThailandDemand();
        const oilSurchargeRateMasters = await Promise.all(
          ['THAILAND_OIL_SURCHARGE', 'OIL_SURCHARGE']
            .map((categoryCode) => RateMasterService.getEffectiveRate(
              categoryCode,
              billingDate,
            )),
        );

        const oilSurchargeRateCandidates = oilSurchargeRateMasters.filter((rateMaster) => rateMaster
          && rateMaster.rate !== undefined
          && rateMaster.rate !== null);
        const oilSurchargeRateMaster = oilSurchargeRateCandidates.find((rateMaster) => (
          (parseFloat(rateMaster.rate) || 0) > 0
        )) || oilSurchargeRateCandidates[0];
        const fallbackOilSurchargeRateMaster = oilSurchargeRateMaster
          || await findFallbackRate(['THAILAND_OIL_SURCHARGE', 'OIL_SURCHARGE']);
        const oilSurchargeRate = fallbackOilSurchargeRateMaster
          ? parseFloat(fallbackOilSurchargeRateMaster.rate) || 0
          : 0;

        this.formData.thailandDemand = Object.fromEntries(
          Object.entries(currentDemand).map(([key, line]) => [
            key,
            {
              ...line,
              rate: rateMap[key] || 0,
            },
          ]),
        );
        this.formData.oilSurchargeRate = oilSurchargeRate;
        this.thailandDemandRatesLoadKey = loadKey;
        this.validateAndEmit();
        this.thailandDemandRatesLoadingKey = '';
      } catch (error) {
        console.error('❌ Error loading Thailand demand rates:', error);
      }
    },

    getThailandLineUnits(key, line = {}) {
      const difference = parseFloat(line.difference);
      const units = parseFloat(line.units);

      if (!Number.isNaN(difference)) {
        return Math.max(difference, 0);
      }

      if (!Number.isNaN(units)) {
        return Math.max(units, 0);
      }

      const finalReading = parseFloat(line.finalReading) || 0;
      const initialReading = parseFloat(line.initialReading) || 0;
      return Math.max(finalReading - initialReading, 0);
    },

    getThailandLineRate(key, line = {}) {
      const rate = parseFloat(line.rate);
      if (!Number.isNaN(rate)) {
        return rate;
      }

      const matchingLine = this.thailandUnitLines.find((item) => item.key === key);
      return matchingLine ? matchingLine.rate : 0;
    },

    getThailandDemandRate(line = {}) {
      const rate = parseFloat(line.rate);
      return Number.isNaN(rate) ? 0 : rate;
    },

    syncThailandUnitLine(key) {
      const line = this.formData.thailandUnits?.[key];

      if (!line) {
        return;
      }

      const units = Math.max(parseFloat(line.units) || 0, 0);

      this.$set(this.formData.thailandUnits, key, {
        ...line,
        units,
        difference: units,
        rate: this.getThailandLineRate(key, line),
      });

      this.validateAndEmit();
    },

    formatThailandRate(rate) {
      return parseFloat(rate || 0).toLocaleString('en-US', {
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      });
    },

    formatThailandDifference(key) {
      const line = this.formData.thailandUnits?.[key] || {};
      return this.getThailandLineUnits(key, line).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    formatThailandUnits(key) {
      return this.formatThailandDifference(key);
    },

    formatThailandDemandTotal(key) {
      const line = this.formData.thailandDemand?.[key] || {};
      const kw = Math.max(parseFloat(line.kw) || 0, 0);
      return kw.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    getThailandDemandCharge(key, line = {}) {
      const kw = Math.max(parseFloat(line.kw) || 0, 0);
      const rate = this.getThailandDemandRate(line);
      return kw * rate;
    },

    formatThailandDemandCharge(key) {
      const line = this.formData.thailandDemand?.[key] || {};
      return this.getThailandDemandCharge(key, line).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
    },

    normalizeThailandUnits(units = {}) {
      return Object.fromEntries(
        Object.entries(units).map(([key, line]) => {
          const hasFinalReading = line?.finalReading !== undefined && line?.finalReading !== null && line?.finalReading !== '';
          const hasInitialReading = line?.initialReading !== undefined && line?.initialReading !== null && line?.initialReading !== '';
          const finalReading = hasFinalReading ? (parseFloat(line.finalReading) || 0) : 0;
          const initialReading = hasInitialReading ? (parseFloat(line.initialReading) || 0) : 0;
          const explicitUnits = parseFloat(line?.units);
          const explicitDifference = parseFloat(line?.difference);
          const calculatedDifference = hasFinalReading && hasInitialReading
            ? Math.max(finalReading - initialReading, 0)
            : NaN;
          let unitsValue;
          if (!Number.isNaN(explicitUnits)) {
            unitsValue = Math.max(explicitUnits, 0);
          } else if (!Number.isNaN(explicitDifference)) {
            unitsValue = Math.max(explicitDifference, 0);
          } else if (!Number.isNaN(calculatedDifference)) {
            unitsValue = calculatedDifference;
          } else {
            unitsValue = 0;
          }
          const difference = !Number.isNaN(calculatedDifference) && calculatedDifference > 0
            ? calculatedDifference
            : unitsValue;
          const rate = this.getThailandLineRate(key, line);

          return [key, {
            ...line,
            finalReading,
            initialReading,
            difference,
            units: unitsValue,
            rate,
          }];
        }),
      );
    },

    hasSavedThailandTariffData() {
      const savedDemand = this.initialData?.thailandDemand || {};
      const hasDemandRate = Object.values(savedDemand)
        .some((line) => (parseFloat(line?.rate) || 0) > 0);
      const hasOilSurchargeRate = this.initialData?.oilSurchargeRate !== undefined
        && this.initialData?.oilSurchargeRate !== null
        && this.initialData?.oilSurchargeRate !== '';

      return hasDemandRate && hasOilSurchargeRate;
    },

    normalizeThailandDemand(demand = {}) {
      return Object.fromEntries(
        Object.entries(demand).map(([key, line]) => {
          const kw = parseFloat(line?.kw) || 0;
          const rate = this.getThailandDemandRate(line);

          return [key, {
            ...line,
            kw,
            rate,
          }];
        }),
      );
    },

    getSubmissionKvaDemandCharges() {
      if (this.isThailandMode) {
        return this.thailandDemandChargeTotal;
      }

      if (!this.showManualKvaDemandCharges) {
        return 0;
      }

      return parseFloat(this.formData.kvaDemandCharges) || 0;
    },

    resetElectricityFormData(overrides = {}) {
      this.formData = {
        kvaDemand: 0,
        actualBillAmount: 0,
        kvaDemandCharges: 0,
        actualKwhFromBill: 0,
        dieselConsumption: 0,
        runningHours: 0,
        notes: '',
        thailandUnits: this.createThailandUnits(),
        thailandDemand: this.createThailandDemand(),
        oilSurchargeRate: 0,
        ...overrides,
      };
    },

    validateAndEmit() {
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.validate();
        }

        const normalizedThailandUnits = this.normalizeThailandUnits(this.formData.thailandUnits);
        const normalizedThailandDemand = this.normalizeThailandDemand(this.formData.thailandDemand);

        // Emit form data changes
        this.$emit('form-data-changed', {
          formData: {
            ...this.formData,
            thailandUnits: normalizedThailandUnits,
            thailandDemand: normalizedThailandDemand,
          },
          isValid: this.valid,
        });

        // Emit data-updated for edit mode
        if (this.editMode) {
          if (this.isDGMode) {
            // DG mode - emit DG specific data
            this.$emit('data-updated', {
              dieselConsumption: this.formData.dieselConsumption,
              runningHours: this.formData.runningHours,
              notes: this.formData.notes,
            });
          } else {
            // Electricity mode - emit electricity specific data
            const kvaDemand = this.isThailandMode
              ? this.thailandMaxDemand
              : this.formData.kvaDemand;

            this.$emit('data-updated', {
              kvaDemand,
              actualBillAmount: this.formData.actualBillAmount,
              kvaDemandCharges: this.getSubmissionKvaDemandCharges(),
              actualKwhFromBill: this.formData.actualKwhFromBill,
              thailandUnits: normalizedThailandUnits,
              thailandDemand: normalizedThailandDemand,
              oilSurchargeRate: this.formData.oilSurchargeRate,
              notes: this.formData.notes,
            });
          }
        }
      });
    },

    submitForm() {
      if (!this.valid) {
        this.$emit('show-message', {
          type: 'error',
          message: 'Please complete all required fields correctly',
        });
        return;
      }

      let submissionData;

      if (this.isDGMode) {
        // DG mode validation and submission
        const dieselConsumption = parseFloat(this.formData.dieselConsumption);
        const runningHours = parseFloat(this.formData.runningHours);

        if (Number.isNaN(dieselConsumption) || dieselConsumption <= 0) {
          this.$emit('show-message', {
            type: 'error',
            message: 'Invalid diesel consumption value',
          });
          return;
        }

        if (Number.isNaN(runningHours) || runningHours <= 0) {
          this.$emit('show-message', {
            type: 'error',
            message: 'Invalid running hours value',
          });
          return;
        }

        submissionData = {
          dieselConsumption,
          runningHours,
          notes: this.formData.notes || '',
        };
      } else {
        // Electricity mode validation and submission
        const kvaDemand = parseFloat(this.formData.kvaDemand);
        const actualBillAmount = parseFloat(this.formData.actualBillAmount);

        if (Number.isNaN(kvaDemand) || kvaDemand < 0) {
          this.$emit('show-message', {
            type: 'error',
            message: 'Invalid kVA demand value',
          });
          return;
        }

        if (Number.isNaN(actualBillAmount) || actualBillAmount < 0) {
          this.$emit('show-message', {
            type: 'error',
            message: 'Invalid actual bill amount',
          });
          return;
        }

        const actualKwhFromBill = parseFloat(this.formData.actualKwhFromBill);

        if (Number.isNaN(actualKwhFromBill) || actualKwhFromBill < 0) {
          this.$emit('show-message', {
            type: 'error',
            message: 'Invalid actual kWh from bill value',
          });
          return;
        }

        submissionData = {
          kvaDemand,
          actualBillAmount,
          kvaDemandCharges: this.getSubmissionKvaDemandCharges(),
          actualKwhFromBill,
          thailandUnits: this.normalizeThailandUnits(this.formData.thailandUnits),
          thailandDemand: this.normalizeThailandDemand(this.formData.thailandDemand),
          oilSurchargeRate: parseFloat(this.formData.oilSurchargeRate) || 0,
          notes: this.formData.notes || '',
        };

        if (this.isThailandMode) {
          submissionData.kvaDemand = this.thailandMaxDemand;
        }
      }

      this.$emit('form-submitted', submissionData);

      this.$emit('show-message', {
        type: 'success',
        message: `${this.isDGMode ? 'DG' : 'Manual'} data entry completed successfully`,
      });
    },

    resetForm() {
      if (this.isDGMode) {
        this.formData = {
          kvaDemand: 0,
          actualBillAmount: 0,
          kvaDemandCharges: 0,
          actualKwhFromBill: 0,
          dieselConsumption: 0,
          runningHours: 0,
          notes: '',
        };
      } else {
        this.resetElectricityFormData();
      }

      if (this.$refs.form) {
        this.$refs.form.resetValidation();
      }

      this.$emit('form-reset');

      this.$emit('show-message', {
        type: 'info',
        message: 'Form has been reset',
      });
    },

    // Public method to get current form data
    getFormData() {
      return {
        formData: { ...this.formData },
        isValid: this.valid,
      };
    },

    // Public method to set form data
    setFormData(data) {
      this.formData = { ...data };
      this.validateAndEmit();
    },
  },
};
</script>

<style scoped>
.v-text-field >>> input[type="number"] {
  -moz-appearance: textfield;
}

.v-text-field >>> input[type="number"]::-webkit-outer-spin-button,
.v-text-field >>> input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.thailand-consumption-card {
  border-radius: 12px;
  overflow: hidden;
}

.thailand-demand-card {
  border-radius: 12px;
  overflow: hidden;
}

.thailand-consumption-table >>> table {
  width: 100%;
}

.thailand-demand-table >>> table {
  width: 100%;
}

.thailand-consumption-table >>> th,
.thailand-consumption-table >>> td {
  padding: 12px 10px;
  vertical-align: middle;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.thailand-demand-table >>> th,
.thailand-demand-table >>> td {
  padding: 12px 10px;
  vertical-align: middle;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.thailand-consumption-table >>> th {
  background: #f4f6fb;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.thailand-demand-table >>> th {
  background: #f4f6fb;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.thailand-consumption-table >>> tbody tr:nth-child(even) {
  background: #fafbff;
}

.thailand-demand-table >>> tbody tr:nth-child(even) {
  background: #fafbff;
}

.unit-label-cell {
  min-width: 220px;
}

.thailand-table-input {
  max-width: 160px;
  margin: 0 auto;
}

.thailand-total-row {
  background: linear-gradient(90deg, rgba(210, 207, 255, 0.55), rgba(225, 255, 226, 0.55));
  border-radius: 10px;
  padding: 14px 16px;
}

.thailand-total-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border-radius: 4px;
  background: #d6d2ff;
  font-weight: 700;
  letter-spacing: 0.04em;
}
</style>
