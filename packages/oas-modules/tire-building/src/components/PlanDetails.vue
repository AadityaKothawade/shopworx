<template>
  <v-card flat class="transparent" style="height:100%">
    <v-card-title
      class="justify-space-between white--text"
      :class="theme.isDark ? 'secondary' : 'primary'"
    >
      {{ selectedPlan.partname }}
      <!-- {{ cycletime.partname }} -->
      <add-building-material
        :disabled="loading || submitted"
        :part="cycletime.partnumber"
        :buildingMaterial="buildingMaterial"
        @on-add="onAddMaterial"
      />
    </v-card-title>
    <v-card-text class="px-0 mt-2" :style="`height: calc(100% - ${cardHeight});`">
      <v-form ref="form" v-model="isValid">
        <v-row>
          <v-col cols="8">
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  MBD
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
                  autofocus
                  type="number"
                  single-line
                  :disabled="loading || submitted"
                  :loading="fetching"
                  :rules="snoRules"
                  hide-details="auto"
                  tabindex="1"
                  ref="serialNumber"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="my-2"></v-divider>
            <v-row class="pl-4">
              <v-col cols="4" class="my-auto">
                <div class="title">
                  CARCASS CODE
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
                  WEIGHT
                </div>
              </v-col>
              <v-col cols="8">
                <v-text-field
                  dense
                  outlined
                  type="number"
                  v-model.number="cycletime.weight"
                  single-line
                  :disabled="loading || submitted"
                  :rules="weightRules"
                  hide-details="auto"
                  tabindex="2"
                  ref="weight"
                  @keyup.enter="handleSubmit"
                ></v-text-field>
              </v-col>
            </v-row>
            <v-divider class="mt-2"></v-divider>
          </v-col>
          <v-col cols="4" class="my-auto">
            <v-card flat dark :class="theme.isDark ? 'secondary' : 'primary'">
              <v-card-title>
                CARCASS WEIGHT (KG)
              </v-card-title>
              <v-card-text class="title text-center">
                <v-row>
                  <v-col cols="6">
                    <v-row no-gutters>
                      <v-col cols="6">
                        MIN
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.minweight }}
                      </v-col>
                      <v-col cols="6">
                        AVG
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.avgweight }}
                      </v-col>
                      <v-col cols="6">
                        MAX
                      </v-col>
                      <v-col cols="6">
                        {{ selectedPlan.maxweight }}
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
                      ACT &nbsp;&nbsp;{{ cycletime.weight || '-' }}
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
import AddBuildingMaterial from './AddBuildingMaterial.vue';

export default {
  name: 'PlanDetails',
  inject: ['theme'],
  components: {
    AddBuildingMaterial,
  },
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
      cycletime: {
        metalstrip: '',
        weight: '',
      },
      buildingMaterial: {},
      newCycleStarted: false,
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
        (v) => (!!v && v <= this.selectedPlan.netweight * 2 && v >= 1) || 'Weight is invalid',
      ],
    };
  },
  async created() {
    const carcassDate = localStorage.getItem('carcassdate');
    this.fetching = true;
    this.cycletime = {
      ...this.cycletime,
      ...this.selectedPlan,
    };
    // eslint-disable-next-line
    delete this.cycletime._id;
    this.newQuantity = this.selectedPlan.actualquantity ? this.selectedPlan.actualquantity + 1 : 1;
    if (!this.businessTime) {
      await this.getBusinessTime();
    }
    const lastCycle = await this.fetchLastCycle(this.id);
    this.buildingMaterial = {
      sapno: lastCycle?.sapno || '',
      drumwidth: lastCycle?.drumwidth || '',
      drumdia: lastCycle?.drumdia || '',
      drumcircum: lastCycle?.drumcircum || '',
      rawmaterials: lastCycle?.rawmaterials || [],
    };
    const { date } = this.businessTime;
    const today = `${date.substring(0, 4)}-${date.substring(4, 6)}-${date.substring(6, 8)}`;
    this.yy = formatDate(new Date(today), 'yy');
    // add a check to get it from previous cycle or localstorage
    this.ddd = carcassDate || dayOfYear(new Date(today));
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
  },
  computed: {
    ...mapGetters('user', ['siteName']),
    ...mapState('helper', ['serverTime']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('tireBuilding', ['selectedPlan']),
    id() {
      return this.$route.params.id;
    },
    disableClearBtn() {
      return (!this.serialNumber
        && !this.cycletime.weight)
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
      const { weight } = this.cycletime;
      if (weight) {
        const { avgweight } = this.selectedPlan;
        if (weight) {
          const plusThreePercent = avgweight + (avgweight * 0.03);
          const minusThreePercent = avgweight - (avgweight * 0.03);
          const plusTwoPercent = avgweight + (avgweight * 0.02);
          const minusTwoPercent = avgweight - (avgweight * 0.02);
          if (weight < minusThreePercent || weight > plusThreePercent) {
            color = 'error';
          } else if ((weight > minusThreePercent && weight < minusTwoPercent)
            || (weight > plusTwoPercent && weight < plusThreePercent)) {
            color = 'warning';
          } else if (weight > minusTwoPercent || weight < plusTwoPercent) {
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
    ...mapActions('tireBuilding', ['updatePlan', 'createNewCycle', 'fetchMetalStripRecords', 'fetchLastCycle']),
    onAddMaterial(e) {
      this.buildingMaterial = e;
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
        const isCarcassRecord = records.filter((r) => r.assetid === 6).length === 1;
        this.isValidStrip = !isCarcassRecord;
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (this.isValidStrip) {
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is valid.`,
            type: 'success',
          };
          this.$refs.weight.focus();
        } else {
          this.alert = {
            show: true,
            text: `${time}: Tire Serial no ${this.cycletime.metalstrip} is invalid.`,
            type: 'error',
          };
        }
        this.fetching = false;
      } else {
        this.cycletime.metalstrip = '';
      }
    },
    clear() {
      this.serialNumber = '';
      this.cycletime.weight = '';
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
          text: `${time}: New cycle initialized! Actual quantity = ${this.newQuantity - 1}`,
          type: 'success',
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
      localStorage.setItem('carcassdate', this.ddd);

      if (success) {
        const status = this.newQuantity === +this.selectedPlan.plannedquantity ? 'complete' : 'inProgress';
        const result = await Promise.all([
          this.updatePlan({
            // eslint-disable-next-line
            id: this.selectedPlan._id,
            payload: {
              actualquantity: this.newQuantity,
              status,
              actualstart: this.selectedPlan.status === 'notStarted' ? this.serverTime : this.selectedPlan.actualstart,
              actualend: status === 'complete' ? this.serverTime : '',
            },
          }),
          this.createNewCycle({
            ...this.cycletime,
            ...this.buildingMaterial,
            metalstrip: `${this.yy}${this.ddd}${this.factoryCode}${this.serialNumber}`,
            quantity: this.newQuantity,
            timestamp: this.serverTime,
          }),
        ]);
        const time = formatDate(new Date(this.serverTime), 'HH:mm');
        if (result && result.every((e) => e)) {
          this.alert = {
            show: true,
            text: `${time}: Data saved successfully! Actual quantity = ${this.newQuantity}`,
            type: 'success',
          };
          this.newCycleStarted = false;
          this.submitted = true;
          this.newQuantity += 1;
        } else {
          this.alert = {
            show: true,
            text: `${time}: Data submission failed`,
            type: 'error',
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
