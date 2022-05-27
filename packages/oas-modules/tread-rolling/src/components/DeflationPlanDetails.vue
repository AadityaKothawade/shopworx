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
                  :disabled="loading || submitted"
                  v-model="cycletime.shoulderstrip"
                  single-line
                  :rules="selectedPlan.shoulderstriprequired ? stripRules: []"
                  hide-details="auto"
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
      part: null,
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
      newQuantity: 0,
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
        (v) => (!!v && v >= Math.abs(this.acttrweight)) || 'Weight is invalid',
      ],
    };
  },
  async created() {
    this.cycletime = {
      ...this.cycletime,
      ...this.selectedPlan,
    };
    console.log(this.cycletime);
    // eslint-disable-next-line
    delete this.cycletime._id;
    this.newQuantity = this.selectedPlan.actualquantity ? this.selectedPlan.actualquantity + 1 : 1;
    if (!this.businessTime) {
      await this.getBusinessTime();
    }
    this.part = await this.fetchPart(this.cycletime.partnumber);
    console.log(this.part);
    const { date } = this.businessTime;
    const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
    this.yy = formatDate(new Date(today), 'yy');
    this.ddd = dayOfYear(new Date(today));
    this.ddd = this.ddd.toString().padStart(3, '0');
    this.factoryCode = this.siteName;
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
    disableClearBtn() {
      return (!this.serialNumber
        && !this.cycletime.actgtweight
        && !this.cycletime.batchnumber
        && !this.cycletime.lotnumber
        && (!this.cycletime.shoulderstrip && this.selectedPlan.shoulderstriprequired))
        || this.submitted;
    },
    disableCycleBtn() {
      const { status, actualquantity } = this.selectedPlan;
      return status !== 'inProgress'
        || this.newQuantity === actualquantity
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
    ...mapActions('treadRolling', ['updateCycle', 'updatePlan', 'fetchMetalStripRecords', 'fetchPart', 'updatePart']),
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
        this.isValidStrip = isInflationRecord && isCarcassRecord;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          // eslint-disable-next-line
          this.cycletimeId = inflationRecord._id;
          this.cycletime.carcassweight = inflationRecord.carcassweight;
          this.cycletime.acttrweight = this.cycletime.actgtweight - this.cycletime.carcassweight;
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is valid.`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
          let diff = (this.cycletime.acttrweight || 0) - this.selectedPlan.trweight;
          diff = Math.round((diff + Number.EPSILON) * 100) / 100;
          this.acttrweight = diff;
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
          text: `${time}: New cycle initialized! Actual quantity = ${this.newQuantity - 1}`,
          color: 'success',
          icon: 'mdi-check-circle-outline',
        };
        this.clear();
      }
    },
    async submit() {
      this.loading = true;
      const success = await this.getServerTime();
      if (success) {
        const status = this.newQuantity === +this.selectedPlan.plannedquantity ? 'complete' : 'inProgress';
        const result = await this.updateCycle({
          id: this.cycletimeId,
          payload: {
            ...this.cycletime,
            metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
            cycleend: this.serverTime,
            cyclestatus: 'complete',
            assetid: 7,
          },
        });
        this.updatePlan({
          // eslint-disable-next-line
          id: this.selectedPlan._id,
          payload: {
            actualquantity: this.newQuantity,
            status,
            lastmetalstrip: this.cycletime.metalstrip,
            lastcyclestart: this.serverTime,
            actualstart: this.selectedPlan.status === 'notStarted' ? this.serverTime : this.selectedPlan.actualstart,
            actualend: status === 'complete' ? this.serverTime : '',
          },
        });
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result) {
          // get part and update part
          const inventory = this.part.gtinventory || 0;
          await this.updatePart({
            // eslint-disable-next-line no-underscore-dangle
            id: this.part._id,
            payload: {
              gtinventory: inventory + 1,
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
          this.newQuantity += 1;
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
