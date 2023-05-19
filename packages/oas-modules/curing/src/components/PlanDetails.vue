<template>
  <v-card flat class="transparent" style="height:100%">
    <downtime-dialog
      v-model="downtime"
      :record="downtimeRecord"
      @updated="fetchDowntimes"
    />
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      {{ this.cycletime.moldcategory }}
      {{ selectedPlan.partname }}
      <view-parameters :plan="selectedPlan" />
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="6">
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  LINE
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.linename"
                  single-line
                  hide-details="auto"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  MACHINE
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
                  autofocus
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="dddRules"
                  tabindex="1"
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
                  tabindex="2"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  MOULD NO.
                </div>
              </v-col>
              <v-col cols="8">
                <!-- <v-select
                  dense
                  outlined
                  :items="molds"
                  item-text="moldnumber"
                  item-value="moldnumber"
                  v-model="cycletime.moldnumber"
                  :disabled="loading || submitted"
                  single-line
                  hide-details="auto"
                  @change="onMoldChange"
                ></v-select> -->
                <v-text-field
                dense
                outlined
                v-model="cycletime.moldnumber"
                disabled
                single-line
                hide-details="auto"
                item-text="moldnumber"
                item-value="moldnumber">
                </v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  MOULD CATEGORY
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  disabled
                  v-model="cycletime.moldcategory"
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
          </v-col>
          <v-col cols="3">
            <pending-queue :plan="selectedPlan" />
            <gt-request :plan="selectedPlan" />
          </v-col>
          <v-col cols="3">
            <cavity-card :plan="selectedPlan" :theme="theme" />
            <curing-status :plan="selectedPlan" :theme="theme" />
          </v-col>
          <v-col cols="3">
            <v-btn
              block
              depressed
              @click="clear"
              :disabled="disableClearBtn || loading"
            >
              Clear
            </v-btn>
          </v-col>
          <v-col cols="3">
            <v-btn
              block
              depressed
              class="primary"
              @click="submit"
              :loading="loading"
              :disabled="!isValid || submitted || disableSubmitBtn|| !runningPlans
              || !isValidStrip"
            >
              Submit
            </v-btn>
          </v-col>
          <v-col cols="3">
            <v-btn
              block
              depressed
              @click="gtscrapbutton"
              :disabled="!isValid || submitted || disableSubmitBtn|| !runningPlans
              || !isValidStrip"
            >
              GT Scrap
            </v-btn>
          </v-col>
          <v-col cols="3">
            <v-btn
              block
              depressed
              class="error"
              @click="abortPlan"
            >
              Stop Tire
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
import ViewParameters from './ViewParameters.vue';
import CavityCard from './CavityCard.vue';
import CuringStatus from './CuringStatus.vue';
import GtRequest from './GtRequest.vue';
import PendingQueue from './PendingQueue.vue';
import DowntimeDialog from './DowntimeDialog.vue';

export default {
  name: 'PlanDetails',
  inject: ['theme'],
  components: {
    ViewParameters,
    CavityCard,
    CuringStatus,
    GtRequest,
    PendingQueue,
    DowntimeDialog,
  },
  data() {
    return {
      isValid: false,
      gtscrap: false,
      cycleid: null,
      isValidStrip: false,
      fetching: false,
      isCurrentCycle: false,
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
        weight: '',
      },
      downtime: false,
      downtimeRecord: null,
      runningPlans: false,
      cycletimeId: null,
      newQuantity: 0,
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
        (v) => (v && v <= this.selectedPlan.netweight * 2) || 'Weight is invalid',
      ],
    };
  },
  created() {
    this.init();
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
    ...mapState('curing', ['selectedPlan', 'molds']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return !this.serialNumber
        || this.submitted;
    },
    disableSubmitBtn() {
      return this.gtscrap
        || this.submitted;
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('curing', [
      'fetchPlan',
      'updatePlan',
      'createNewCycle',
      'fetchMetalStripRecords',
      'fetchCuringSummary',
      'fetchLastCycle',
      'updateCycle',
      'updategtscrap',
      'updateGTInventory',
      'fetchMachinePlans',
      'fetchMachineDowntime',
      'fetchFromMissingStripNumber',
    ]),
    async init() {
      this.cycletime = {
        ...this.cycletime,
        ...this.selectedPlan,
      };
      this.getMoldNumber(this.cycletime.moldnumber);
      await this.setInProgressCycle();
      await this.fetchDowntimes();
      // eslint-disable-next-line
      delete this.cycletime._id;
      this.newQuantity = this.selectedPlan.actualquantity
        ? this.selectedPlan.actualquantity + 1
        : 1;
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
    async fetchDowntimes() {
      this.downtimeRecord = await this.fetchMachineDowntime({
        machinename: this.cycletime.machinename,
      });
      this.downtime = !!this.downtimeRecord;
    },
    getMoldNumber(e) {
      this.mold = this.molds.find((m) => m.moldnumber === e);
      this.cycletime.moldcategory = this.mold?.moldcategory;
    },
    // onMoldChange(e) {
    //   this.mold = this.molds.find((m) => m.moldnumber === e);
    //   this.cycletime.moldcategory = this.mold?.moldcategory;
    // },
    async setInProgressCycle() {
      this.submitted = false;
      this.runningPlans = false;
      const lastCycle = await this.fetchLastCycle({
        planid: this.selectedPlan.planid,
        metalstrip: this.selectedPlan?.lastmetalstrip,
      });
      if (lastCycle && !lastCycle.curingendtime) {
        this.isCurrentCycle = true;
      }
      const runningPlans = await this.fetchMachinePlans({
        planid: this.selectedPlan.planid,
        machinename: this.selectedPlan.machinename,
        moldnumber: this.selectedPlan.moldnumber,
        status: 'inProgress',
      });
      if (lastCycle) {
        this.submitted = true;
        this.cycletime = {
          ...this.cycletime,
          metalstrip: lastCycle.metalstrip,
        };
        // parse metal strip
        this.yy = lastCycle.metalstrip.substring(0, 2);
        this.ddd = lastCycle.metalstrip.substring(2, 5);
        this.factoryCode = lastCycle.metalstrip.substring(5, 6);
        this.serialNumber = lastCycle.metalstrip.substring(6, 10);
        // eslint-disable-next-line
        this.cycletimeId = lastCycle._id;
        if (this.cycletime.curingremainingtime < 0) {
          this.submitted = false;
          this.serialNumber = '';
        }
      }
      if (runningPlans) {
        this.runningPlans = true;
      }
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
        const defaltionRecord = records.find((r) => (
          r.assetid === 7
          && r.cyclestatus === 'complete'
          && r.partnumber === this.cycletime.partnumber && r.gtscrap !== true));
        this.cycleid = defaltionRecord ? defaltionRecord._id : '-';
        const curingRecord = await this.fetchCuringSummary(this.cycletime.metalstrip);
        const metalStripRecords = await this.fetchFromMissingStripNumber(this.cycletime.metalstrip);
        const isAlreadyAdded = metalStripRecords.filter((r) => r.assetid === 0).length === 1;
        if (!this.isCurrentCycle) {
          this.isValidStrip = !!defaltionRecord && !curingRecord;
        } else {
          this.isValidStrip = true;
        }
        this.isValidStrip = !this.isValidStrip ? isAlreadyAdded : this.isValidStrip;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is valid.`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
        } else {
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is invalid.`,
            color: 'error',
            icon: 'mdi-alert-circle-outline',
          };
        }
        this.fetching = false;
      } else {
        // this.cycletime.metalstrip = '';
      }
    },
    clear() {
      this.serialNumber = '';
      this.$nextTick(() => {
        this.$refs.form.resetValidation();
      });
    },
    async submit() {
      this.loading = true;
      const success = await this.getServerTime();
      if (success) {
        const result = await Promise.all([
          this.updatePlan({
            // eslint-disable-next-line
            id: this.selectedPlan._id,
            payload: {
              status: 'inProgress',
              actualquantity: this.newQuantity,
              lastmetalstrip: this.cycletime.metalstrip,
              lastcyclestart: this.serverTime,
              actualstart: this.selectedPlan.status === 'notStarted' ? this.serverTime : this.selectedPlan.actualstart,
            },
          }),
          this.createNewCycle({
            ...this.cycletime,
            metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
            timestamp: this.serverTime,
            stdcycletime: (this.cycletime.curingtime + this.cycletime.handlingtime) * 60,
            lastupdatedtime: this.serverTime,
            cyclestatus: 'inProgress',
            validcycle: true,
          }),
          this.updateGTInventory({
            gtcode: this.cycletime.gtcode,
            payload: {
              gtinventory: this.cycletime.gtinventory - 1,
            },
          }),
        ]);
        this.setInProgressCycle();
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result && result.every((e) => e)) {
          this.alert = {
            show: true,
            text: `${time}: Data saved successfully!`,
            color: 'success',
            icon: 'mdi-check-circle-outline',
          };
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
    },
    async abortPlan() {
      if (await this.$root.$confirm.open(
        'Stop Tire',
        `Are you sure you want to stop ${this.selectedPlan.partnumber}?`,
      )) {
        await this.updatePlan({
          // eslint-disable-next-line
          id: this.selectedPlan._id,
          payload: {
            status: 'abort',
            actualend: new Date().getTime(),
          },
          listType: this.listType,
        });
        await this.updateCycle({
          planId: this.selectedPlan.planid,
          payload: {
            status: 'abort',
            cyclestatus: 'abort',
            validcycle: false,
            timestamp: new Date().getTime(),
            lastupdatedtime: new Date().getTime(),
          },
        });
        this.$router.replace({ name: 'curing' });
      }
    },
    async gtscrapbutton() {
      await this.updategtscrap({
        id: this.cycleid,
        payload: {
          gtscrap: true,
        },
      });
      if (this.cycletime.gtinventory > 0) {
        await this.updateGTInventory({
          gtcode: this.cycletime.gtcode,
          payload: {
            gtinventory: this.cycletime.gtinventory - 1,
          },
        });
      }
      this.assignMetalStrip();
    },
  },
  watch: {
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '42px';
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
