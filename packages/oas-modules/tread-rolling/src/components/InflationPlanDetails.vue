<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      <!-- {{ selectedPlan.partname }} -->
      {{ cycletime.partname }}
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="8">
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  SELECT MACHINE
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.treadmachine"
                  single-line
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
                  ENTER OVEN NO
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.machinename"
                  single-line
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
                  CARCASS WEIGHT
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.carcassweight"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  TREAD COMPOUND
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.compoundtype"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  TREAD ROLL WEIGHT
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  type="number"
                  v-model.number="cycletime.trweight"
                  single-line
                  disabled
                  :rules="weightRules"
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="mt-2"></v-divider>
          </v-col>
          <v-col cols="4" class="my-auto">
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
        right
        absolute
        top
        text
        v-model="alert.show"
        border="left"
        outlined
        width="40%"
        :color="alert.color"
        :timeout="10000"
      >
        <v-icon :color="alert.color">{{ alert.icon }}</v-icon>
        {{ alert.text }}
        <template #action="{ attrs }">
          <v-btn
            text
            :color="alert.color"
            v-bind="attrs"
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
      alert: {
        show: false,
        text: '',
        color: '',
        icon: '',
      },
      submitted: false,
      yy: '',
      ddd: '',
      factoryCode: '',
      serialNumber: '',
      cycletime: {
        metalstrip: '',
      },
      newCycleStarted: false,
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
      ],
    };
  },
  async created() {
    this.cycletime = {
      ...this.cycletime,
      ...this.selectedPlan,
      ...this.item,
    };
    // eslint-disable-next-line
    delete this.cycletime._id;
    this.newQuantity = this.selectedPlan.actualquantity ? this.selectedPlan.actualquantity + 1 : 1;
    if (!this.businessTime) {
      await this.getBusinessTime();
    }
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
      return !this.serialNumber
        || this.submitted;
    },
    disableCycleBtn() {
      console.log(this.selectedPlan, 'this.selectedPlan');
      const { status, actualquantity } = this.selectedPlan;
      console.log('this.newQuantity ', this.newQuantity);
      console.log('status ', status);
      console.log('actualquantity ', actualquantity);
      console.log('this.newCycleStarted ', this.newCycleStarted);
      console.log('this.submitted ', this.submitted);
      return status !== 'inProgress'
        || this.newQuantity === actualquantity
        || this.newCycleStarted
        || !this.submitted;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('treadRolling', ['createNewCycle', 'createPlan', 'fetchMetalStripRecords']), // change in code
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
        const isNotTreadRecord = records.filter((r) => r.assetid === 7).length === 0;
        const isCarcassRecord = records
          .filter((r) => r.assetid === 6 && r.partnumber === this.cycletime.carcasscode)
          .length === 1;
        this.isValidStrip = isNotTreadRecord && isCarcassRecord;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          const carcassCT = records.find((r) => r.assetid === 6);
          this.cycletime.carcassweight = carcassCT.weight;
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is valid.`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
        } else {
          this.cycletime.carcassweight = '';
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
      }
    },
    clear() {
      this.serialNumber = '';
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
      console.log(this.selectedPlan);
      // console.log(this.item.planid, 'this.item.planid');
      const success = await this.getServerTime();
      if (success) {
        const status = this.newQuantity === +this.selectedPlan.plannedquantity ? 'complete' : 'inProgress';
        const result = await this.createNewCycle({
          ...this.cycletime,
          metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
          timestamp: this.serverTime,
          cyclestart: this.serverTime,
          cyclestatus: 'inProgress',
          lastmetalstrip: this.cycletime.metalstrip,
          lastcyclestart: this.serverTime,
          assetid: 7,
        });
        const currentPlan = this.selectedPlan;
        delete currentPlan._id;
        await this.createPlan({
          // eslint-disable-next-line
          actualquantity: this.newQuantity,
          status,
          lastmetalstrip: this.cycletime.metalstrip,
          lastcyclestart: this.serverTime,
          actualstart: this.selectedPlan.status === 'notStarted' ? this.serverTime : this.selectedPlan.actualstart,
          actualend: status === 'complete' ? this.serverTime : '',
          ...currentPlan,
          curingplan: this.selectedPlan.planid,
          assetid: 7,
        }, '&query=curingplan=="this.selectedPlan.planid"');
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result) {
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
  },
};
</script>
