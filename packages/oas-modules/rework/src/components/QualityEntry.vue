<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="7">
            <v-row
              :class="theme.isDark ? 'secondary' : 'primary'"
              class="white--text title pa-2"
            >
              {{ pidDescription || '-' }}
            </v-row>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  OPERATION
                </div>
              </v-col>
              <v-col cols="8">
                <v-select
                  dense
                  outlined
                  :disabled="!isRework"
                  single-line
                  v-model="operation"
                  :items="operations"
                  hide-details="auto"
                ></v-select>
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
                  :value="pid"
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
              <v-col
                cols="4"
                v-for="(reason, n) in majorReasons"
                :key="n"
              >
                <v-row>
                  <v-col cols="4" class="my-auto">
                    <v-chip label full-width color="primary">{{reason}}</v-chip>
                  </v-col>
                  <v-col cols="8">
                    <v-text-field
                      label="QTY"
                      dense
                      outlined
                      single-line
                      hide-details="auto"
                      type="number"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="mt-2">
                <div class="title">
                  DEFECT
                </div>
              </v-col>
              <v-col cols="8">
                <v-row>
                  <v-col cols="4">
                    <v-text-field
                      label="QTY"
                      dense
                      outlined
                      single-line
                      hide-details="auto"
                      type="number"
                    ></v-text-field>
                  </v-col>
                  <v-col cols="5">
                    <v-select
                      :items="minorReasons"
                      dense
                      label="Reason"
                      single-line
                      outlined
                    ></v-select>
                  </v-col>
                  <v-col cols="3">
                    <v-btn icon>
                      <v-icon>mdi-plus</v-icon>
                    </v-btn>
                    <v-btn icon>
                      <v-icon>mdi-minus</v-icon>
                    </v-btn>
                  </v-col>
                </v-row>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="5">
            <v-card flat class="transparent">
              <v-card-text class="text-center pa-0">
                <img
                  :src="require('@shopworx/assets/illustrations/ktd-tire-cross-section.jpg')"
                  contain
                  height="300"
                />
                <v-card class="primary white--text">
                  <v-card-title class="py-0 pt-1">
                    Defect code logic
                  </v-card-title>
                  <v-card-text class="text-justify white--text font-weight-medium py-1">
                    Product(Pneumatic - p) <span class="warning--text">[1 character]</span>
                    + Defect <span class="warning--text">[2 characters]</span>
                    + Defect location <span class="warning--text">[positions: 1-7]</span>
                  </v-card-text>
                </v-card>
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
      <v-alert
        text
        border="left"
        outlined
        width="100%"
        :type="alert.type"
      >
        {{ alert.text }}
      </v-alert>
    </v-card-actions>
  </v-card>
</template>

<script>
import { mapState, mapActions, mapGetters } from 'vuex';
import { dayOfYear, formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'QualityEntry',
  inject: ['theme'],
  props: ['isRework'],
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
        type: '',
      },
      submitted: false,
      yy: '',
      ddd: '',
      factoryCode: '',
      serialNumber: '',
      metalstrip: '',
      pid: '',
      pidDescription: '',
      newCycleStarted: false,
      operation: null,
      operations: [],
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
    };
  },
  async created() {
    this.fetching = true;
    this.setOperation();
    const { date } = this.businessTime;
    const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
    this.yy = formatDate(new Date(today), 'yy');
    this.ddd = dayOfYear(new Date(today));
    this.ddd = this.ddd.toString().padStart(3, '0');
    this.factoryCode = this.siteName;
    this.fetching = false;
  },
  beforeDestroy() {
    this.alert = {
      show: false,
      text: '',
      type: '',
    };
    this.clear();
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('rework', ['defectReasons']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return false;
    },
    disableCycleBtn() {
      return false;
    },
    majorReasons() {
      return this.defectReasons
        .filter((r) => r.major)
        .map((r) => r.reasonname);
    },
    minorReasons() {
      return this.defectReasons
        .filter((r) => !r.major)
        .map((r) => r.reasonname);
    },
  },
  methods: {
    ...mapActions('helper', ['getServerTime']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('rework', ['updatePlan', 'createNewCycle', 'fetchMetalStripRecords']),
    setOperation() {
      if (this.isRework) {
        this.operations = ['Rework', 'DOK Rejection', 'Rework Rejection'];
      } else {
        this.operations = ['Scrap'];
      }
      [this.operation] = this.operations;
    },
    async assignMetalStrip() {
      const isValidYy = this.yy && this.yy.length === 2;
      const isValidDdd = this.ddd && this.ddd.length === 3;
      const isValidFactoryCode = this.factoryCode && this.factoryCode.length === 1;
      const isValidSerialNumber = this.serialNumber && this.serialNumber.length === 4;
      if (isValidYy && isValidDdd && isValidFactoryCode && isValidSerialNumber) {
        this.isValidStrip = true;
        this.fetching = true;
        this.metalstrip = `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`;
        const records = await this.fetchMetalStripRecords(this.metalstrip);
        const curingRecord = records.find((r) => r.assetid === 8);
        this.isValidStrip = !!curingRecord;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          this.pid = curingRecord.partnumber;
          this.pidDescription = curingRecord.partname;
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.metalstrip} is valid.`,
            type: 'success',
          };
        } else {
          this.pid = '';
          this.pidDescription = '';
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.metalstrip} is invalid.`,
            type: 'error',
          };
        }
        this.fetching = false;
      } else {
        this.metalstrip = '';
      }
    },
    clear() {
      this.pid = '';
      this.pidDescription = '';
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
          text: `${time}: New cycle initialized!`,
          type: 'success',
        };
        this.clear();
      }
    },
    async submit() {
      this.loading = true;
      const success = await this.getServerTime();
      if (success) {
        const result = await Promise.all([
          this.createNewCycle({
            ...this.cycletime,
            ...this.buildingMaterial,
            metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
            timestamp: this.serverTime,
          }),
        ]);
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result && result.every((e) => e)) {
          this.alert = {
            show: true,
            text: `${time}: Data saved successfully!`,
            type: 'success',
          };
          this.newCycleStarted = false;
          this.submitted = true;
        } else {
          this.alert = {
            show: true,
            text: `${time}: Data submission failed!`,
            type: 'error',
          };
        }
      }
      this.loading = false;
    },
  },
  watch: {
    isRework() {
      this.alert = {
        show: false,
        text: '',
        type: '',
      };
      this.setOperation();
      this.clear();
    },
    alert: {
      immediate: true,
      handler() {
        if (this.alert.show) {
          this.cardHeight = '142px';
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
