<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      {{ selectedPlan.partname }}
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="8">
            <v-row class="pl-4">
              <v-col cols="2" class="my-auto">
                <div class="title">
                  BATCH NUMBER
                </div>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  type="text"
                  dense
                  outlined
                  v-model="cycletime.batchnumber"
                  single-line
                  :disabled="loading || submitted"
                  :rules="batchRules"
                  hide-details="auto"
                  autofocus
                  tabindex="1"
                ></v-text-field>
              </v-col>
              <v-col cols="2" class="my-auto">
                <div class="title">
                  LOT NUMBER
                </div>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  type="text"
                  dense
                  outlined
                  v-model="cycletime.lotnumber"
                  single-line
                  :disabled="loading || submitted"
                  :rules="lotRules"
                  hide-details="auto"
                  tabindex="2"
                ></v-text-field>
              </v-col>
              <v-col cols="2" class="my-auto">
                <div class="title">
                  SHOULDER STRIP
                </div>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  type="text"
                  dense
                  outlined
                  :disabled="loading || submitted || !cycletime.shoulderstriprequired"
                  v-model="cycletime.shoulderstrip"
                  single-line
                  :rules="selectedPlan.shoulderstriprequired ? stripRules: []"
                  hide-details="auto"
                  tabindex="3"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  ENTER TIRE SERIAL NO
                </div>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="yy"
                  type="number"
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="yyRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="ddd"
                  type="number"
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="dddRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="factoryCode"
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="factoryRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
              <v-col cols="2">
                <v-text-field
                  dense
                  outlined
                  v-model="serialNumber"
                  type="number"
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="snoRules"
                  hide-details="auto"
                  tabindex="4"
                  ref="serialNumber"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  PID
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.partnumber"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  ENTER GT WEIGHT
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  type="number"
                  v-model.number="cycletime.actgtweight"
                  single-line
                  :disabled="loading || submitted"
                  :rules="weightRules"
                  hide-details="auto"
                  tabindex="5"
                  @keyup.enter="handleSubmit"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="mt-2"></v-divider>
          </v-col>
          <v-col cols="4" class="my-auto">
            <v-card flat dark :class="theme.isDark ? 'secondary' : 'primary'">
              <v-card-title>
                GT WEIGHT (KG)
              </v-card-title>
              <v-card-text class="title text-center">
                <v-row>
                  <v-col cols="6">
                    <v-row no-gutters>
                      <v-col cols="6">
                        MIN
                      </v-col>
                      <v-col cols="6">
                        {{ this.part.gtminweight }}
                      </v-col>
                      <v-col cols="6">
                        AVG
                      </v-col>
                      <v-col cols="6">
                        {{ this.part.gtavgweight }}
                      </v-col>
                      <v-col cols="6">
                        MAX
                      </v-col>
                      <v-col cols="6">
                        {{ this.part.gtmaxweight }}
                      </v-col>
                    </v-row>
                  </v-col>
                  <v-col cols="6" class="my-auto">
                    <v-chip
                      label
                      class="title"
                      :color="weightColor"
                      :text-color="weightColor !== 'warning' ? 'white' : 'black'"
                    >
                      ACT &nbsp;&nbsp;{{ cycletime.actgtweight || '-' }}
                    </v-chip>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
            <v-card flat dark class="mt-4">
              <v-card-title>
                TR WEIGHT (KG)
              </v-card-title>
              <v-card-text class="title text-center">
                <v-row>
                  <v-col cols="6">
                    STD&nbsp;&nbsp;{{ selectedPlan.trweight }}
                  </v-col>
                  <v-col cols="6">
                    ACT&nbsp;&nbsp;{{ cycletime.acttrweight }}
                  </v-col>
                  <v-col cols="12" class="my-auto">
                    <v-chip
                      label
                      large
                      class="title"
                      :color="trWeightDiff.inference ? (trWeightDiff.inference !== 'okay'
                        ? 'error' : 'success'): 'info'"
                      text-color="white"
                    >
                      <div class="text-uppercase" v-if="trWeightDiff.inference">
                        <v-icon large v-if="trWeightDiff.inference === 'add'" class="mr-4">
                          mdi-arrow-up-bold
                        </v-icon>
                        <v-icon large v-else-if="trWeightDiff.inference === 'remove'" class="mr-4">
                          mdi-arrow-down-bold
                        </v-icon>
                        {{ trWeightDiff.inference }}&nbsp;&nbsp;&nbsp;&nbsp;
                        {{ trWeightDiff.diff }}
                      </div>
                      <div v-else>-</div>
                    </v-chip>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              @click="clear"
              :disabled="disableClearBtn || loading"
            >
              Clear
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              class="primary"
              @click="submit"
              :loading="loading"
              :disabled="!isValid || submitted || !isValidStrip"
            >
              Submit
            </v-btn>
          </v-col>
          <v-col cols="4">
            <v-btn
              block
              depressed
              class="success"
              @click="startNewCycle"
              :disabled="disableCycleBtn || loading"
            >
              New cycle
            </v-btn>
          </v-col>
        </v-row>
      </v-form>
    </v-card-text>
    <v-card-actions v-if="alert.show">
     <v-snackbar
        text
        absolute
        top
        right
        v-model="alert.show"
        border="left"
        outlined
        :timeout="10000"
        width="40%"
        :color="alert.color"
      >
        <v-icon :color="alert.color">{{ alert.icon }}</v-icon>
        {{ alert.text }}
        <template #action="{ attrs }">
        <v-btn
          text
          v-bind="attrs"
          :color="alert.color"
          @click="alert.show = false"
        >
        <v-icon>
            mdi-close
          </v-icon>
        </v-btn>
        </template>
      </v-snackbar>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import { dayOfYear, formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'PlanDetails',
  inject: ['theme'],
  data() {
    return {
      isValid: false,
      gtscrap: true,
      isValidStrip: false,
      fetching: false,
      loading: false,
      cardHeight: '52px',
      acttrweight: 0,
      alert: {
        show: false,
        text: '',
        color: '',
        icon: '',
      },
      part: {},
      submitted: false,
      yy: '',
      ddd: '',
      factoryCode: '',
      serialNumber: '',
      cycletimeId: '',
      cycletime: {
        metalstrip: '',
        actgtweight: 0,
        batchnumber: '',
        lotnumber: '',
        shoulderstrip: '',
      },
      trWeightDiff: {
        inference: '',
        diff: 0,
      },
      newCycleStarted: false,
      batchRules: [
        (v) => !!v || 'Required',
      ],
      lotRules: [
        (v) => !!v || 'Required',
      ],
      stripRules: [
        (v) => !!v || 'Required',
      ],
      yyRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 2) || 'Invalid',
      ],
      dddRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 3) || 'Invalid',
      ],
      factoryRules: [
        (v) => !!v || 'Required',
        (v) => (v && (v.length === 1)) || 'Invalid',
      ],
      snoRules: [
        (v) => !!v || 'Required',
        (v) => (v && v.length === 4) || 'Invalid',
      ],
      weightRules: [
        (v) => !!v || 'Required',
        // eslint-disable-next-line
        (v) => (!!v && v >0 && v <= 2*this.part.gtavgweight) || 'Weight is invalid',
      ],
    };
  },
  async created() {
    this.cycletime = {
      ...this.cycletime,
      ...this.selectedPlan,
    };
    // eslint-disable-next-line
    delete this.cycletime._id;
    if (!this.businessTime) {
      await this.getBusinessTime();
    }
    this.part = await this.fetchPart(this.cycletime.partnumber);
    const lastCycle = await this.fetchLastCycle(this.id);
    this.cycletime.batchnumber = lastCycle?.batchnumber || '';
    this.cycletime.lotnumber = lastCycle?.lotnumber || '';
    this.cycletime.shoulderstrip = lastCycle?.shoulderstrip || '';
    if (this.serialNo) {
      const metalstrip = this.serialNo;
      this.yy = metalstrip.substring(0, 2);
      this.ddd = metalstrip.substring(2, 5);
      this.factoryCode = metalstrip.substring(5, 6);
      this.serialNumber = metalstrip.substring(6, 10);
    } else {
      const { date } = this.businessTime;
      const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
      this.yy = formatDate(new Date(today), 'yy');
      this.ddd = dayOfYear(new Date(today));
      this.ddd = this.ddd.toString().padStart(3, '0');
      this.factoryCode = this.siteName;
    }
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      color: '',
      icon: '',
    };
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('treadRolling', ['selectedPlan']),
    id() {
      return this.$route.params.id;
    },
    serialNo() {
      return this.$route.params.serialno;
    },
    disableClearBtn() {
      return (!this.serialNumber
        && !this.cycletime.actgtweight
        && !this.cycletime.batchnumber
        && !this.cycletime.lotnumber
        && (!this.cycletime.shoulderstrip && this.selectedPlan.shoulderstriprequired))
        || this.submitted;
    },
    disableCycleBtn() {
      const { status } = this.selectedPlan;
      return status === 'complete'
        || status === 'abort'
        || this.newCycleStarted
        || !this.submitted;
    },
    weightColor() {
      let color = 'info';
      const { actgtweight } = this.cycletime;
      if (actgtweight) {
        const { gtavgweight } = this.selectedPlan;
        if (actgtweight) {
          const plusThreePercent = gtavgweight + (gtavgweight * 0.03);
          const minusThreePercent = gtavgweight - (gtavgweight * 0.03);
          const plusTwoPercent = gtavgweight + (gtavgweight * 0.02);
          const minusTwoPercent = gtavgweight - (gtavgweight * 0.02);
          if (actgtweight < minusThreePercent || actgtweight > plusThreePercent) {
            color = 'error';
          } else if ((actgtweight > minusThreePercent && actgtweight < minusTwoPercent)
            || (actgtweight > plusTwoPercent && actgtweight < plusThreePercent)) {
            color = 'warning';
          } else if (actgtweight > minusTwoPercent || actgtweight < plusTwoPercent) {
            color = 'success';
          }
        }
      }
      return color;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('treadRolling', ['updateCycle', 'fetchMetalStripRecords', 'fetchFromMissingStripNumber', 'fetchPart', 'updateGTInventory', 'fetchLastCycle', 'updatePlan']),
    roundOff(val) {
      if (val) {
        return Math.round((val + Number.EPSILON) * 100) / 100;
      }
      return 0;
    },
    async assignMetalStrip() {
      const isValidYy = this.yy && this.yy.length === 2;
      const isValidDdd = this.ddd && this.ddd.length === 3;
      const isValidFactoryCode = this.factoryCode && this.factoryCode.length === 1;
      const isValidSerialNumber = this.serialNumber && this.serialNumber.length === 4;
      if (isValidYy && isValidDdd && isValidFactoryCode && isValidSerialNumber) {
        this.isValidStrip = true;
        this.fetching = true;
        this.cycletime.metalstrip = `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`;
        const records = await this.fetchMetalStripRecords(this.cycletime.metalstrip);
        const inflationRecord = records.find((r) => r.assetid === 7 && r.cyclestatus === 'inProgress');
        const isInflationRecord = !!inflationRecord;
        const isCarcassRecord = records.filter((r) => r.assetid === 6).length === 1;
        const metalStripRecords = await this.fetchFromMissingStripNumber(this.cycletime.metalstrip);
        const missingStripData = metalStripRecords.find((r) => r.assetid === 0
          && r.metalstrip === this.cycletime.metalstrip);
        const recordsIndex = records && records.length > 0
          ? records.findIndex((obj) => obj.metalstrip === missingStripData.metalstrip
          && obj.assetid === 7) : -1;
        let alreadyProcessed = false;
        if (recordsIndex >= 0) {
          alreadyProcessed = true;
        }
        const isAlreadyAdded = metalStripRecords.filter((r) => r.assetid === 0
          && r.metalstrip === this.cycletime.metalstrip).length === 1;
        if (alreadyProcessed) {
          this.isValidStrip = !alreadyProcessed;
        } else if (isInflationRecord && isCarcassRecord) {
          this.isValidStrip = isInflationRecord && isCarcassRecord;
        } else if (isAlreadyAdded) {
          this.isValidStrip = isAlreadyAdded;
        } else {
          this.isValidStrip = false;
        }
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          // eslint-disable-next-line
          if (inflationRecord) {
            this.cycletimeId = inflationRecord._id;
            this.cycletime.carcassweight = inflationRecord.carcassweight;
            this.cycletime.acttrweight = this.cycletime.actgtweight - this.cycletime.carcassweight;
          }
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is valid.`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
          let diff = (this.cycletime.acttrweight || 0) - this.selectedPlan.trweight;
          diff = Math.round((diff + Number.EPSILON) * 100) / 100;
          if (diff === 0) {
            this.trWeightDiff = {
              inference: 'okay',
              diff,
            };
          } else {
            this.trWeightDiff = {
              inference: diff < 0 ? 'add' : 'remove',
              diff: Math.abs(diff),
            };
          }
        } else {
          this.cycletime.acttrweight = 0;
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is invalid.`,
            color: 'error',
            icon: 'mdi-alert-circle-outline',
          };
        }
        this.fetching = false;
      } else {
        this.cycletime.metalstrip = '';
        this.trWeightDiff = {
          inference: '',
          diff: 0,
        };
      }
    },
    setTrWeight() {
      this.cycletime.acttrweight = this.cycletime.actgtweight - this.cycletime.carcassweight;
      let diff = this.cycletime.acttrweight - this.selectedPlan.trweight;
      diff = this.roundOff(diff);
      this.cycletime.acttrweight = this.roundOff(this.cycletime.acttrweight);
      if (diff === 0) {
        this.trWeightDiff = {
          inference: 'okay',
          diff,
        };
      } else {
        this.trWeightDiff = {
          inference: diff < 0 ? 'add' : 'remove',
          diff: Math.abs(diff),
        };
      }
    },
    clear() {
      this.serialNumber = '';
      this.cycletimeId = '';
      this.cycletime.actgtweight = 0;
      this.cycletime.shoulderstrip = '';
      this.$nextTick(() => {
        this.$refs.form.resetValidation();
        this.$refs.serialNumber.focus();
      });
    },
    async startNewCycle() {
      const success = await this.getServerTime();
      if (success) {
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        this.submitted = false;
        this.newCycleStarted = true;
        this.alert = {
          show: true,
          text: `${time}: New cycle initialized!`,
          color: 'success',
          icon: 'mdi-check-circle-outline',
        };
        this.clear();
      }
    },
    handleSubmit() {
      const cond = !this.isValid || this.submitted || !this.isValidStrip;
      if (!cond) {
        this.submit();
      }
    },
    async submit() {
      this.loading = true;
      const success = await this.getServerTime();
      if (success) {
        const result = await this.updateCycle({
          id: this.cycletimeId,
          payload: {
            ...this.cycletime,
            metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
            cycleend: this.serverTime,
            cyclestatus: 'complete',
            assetid: 7,
            gtscrap: false,
            requestedtime: 0,
          },
        });
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result) {
          // get part and update part
          this.part = await this.fetchPart(this.cycletime.partnumber);
          const inventory = this.part.gtinventory || 0;
          await this.updateGTInventory({
            // eslint-disable-next-line no-underscore-dangle
            gtcode: this.part.gtcode,
            payload: {
              gtinventory: inventory + 1,
            },
          });
          await this.updatePlan({
            id: this.selectedPlan._id,
            payload: {
              requestedtime: 0,
            },
          });
          this.alert = {
            show: true,
            text: `${time}: Data saved successfully!`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
          this.newCycleStarted = false;
          this.submitted = true;
        } else {
          this.alert = {
            show: true,
            text: `${time}: Data submission failed`,
            color: 'error',
            icon: 'mdi-alert-circle-outline',
          };
        }
      }
      this.loading = false;
      this.startNewCycle();
    },
  },
  watch: {
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '40px';
        } else {
          this.cardHeight = '52x';
        }
      },
    },
    yy() {
      this.assignMetalStrip();
    },
    ddd() {
      this.assignMetalStrip();
    },
    factoryCode(val) {
      this.factoryCode = val ? val.toUpperCase() : '';
      this.assignMetalStrip();
    },
    serialNumber() {
      this.assignMetalStrip();
    },
    // eslint-disable-next-line
    'cycletime.actgtweight'() {
      this.setTrWeight();
    },
  },
};
</script>
