<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card class="primary">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="1">
            <v-btn
              small
              class="text-none"
              @click="$router.push({ name: 'assemblyProduction' })"
            >
              <v-icon left>mdi-arrow-left</v-icon>
              Back
            </v-btn>
          </v-col>
          <v-col cols="2">
            <div class="white--text">
              {{$t('assemblyProduction.planId')}} :
              <span v-if="selectedPlan">{{selectedPlan.planid}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('assemblyProduction.model')}} :
              <span v-if="selectedPlan">{{selectedPlan.model}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('assemblyProduction.customer')}} :
              <span v-if="selectedPlan">{{selectedPlan.customer}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('assemblyProduction.part')}} :
              <span v-if="selectedPlan">{{selectedPlan.partname}}</span>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('assemblyProduction.productCode')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-text-field
              autofocus
              outlined
              dense
              v-model="productCode"
              required
              ref="productInput"
              @keyup.enter="checks"
              @keyup.tab="checks"
            ></v-text-field>
          </v-col>
          <v-spacer></v-spacer>
          <!-- <v-col cols="1">
            <v-btn
              class="text-none"
              color="success"
              @click="save"
              :disabled="!productCode || productCode.length < 8 || disableSave || !isValid"
            >
              {{$t('assemblyProduction.save')}}
            </v-btn>
          </v-col> -->
        </v-row>
      </v-card-text>
    </v-card>
    <v-card v-if="productCode && productCode.length >= 8
     && showList && checklistToFill" class="mt-1"
      style="height:55vh; overflow-y:auto; overflow-x:hidden;">
      <v-form ref="form" v-model="isValid">
        <v-card-text>
          <v-row v-for="(value, key) in checklistToFill" :key="key">
            <v-row class="checklistHeader mx-0 my-1 pa-2">{{ key }}</v-row>
            <div style="width:100%">
              <v-row v-for="item in value" :key="item.parameter" class="ma-0">
                <v-row>
                  <v-col cols="6">
                    {{ item.parameter }}
                  </v-col>
                  <v-col>
                    {{ item.standards }}
                  </v-col>
                  <v-col>
                    {{ item.acceptancecriteria }}
                  </v-col>
                  <v-col>
                    <div v-if="item.inputtype.toLowerCase() === 'text'">
                      <v-text-field
                        outlined
                        dense
                        v-model="item.value"
                        required
                        :label="$t('value')"
                        class="inputClass"
                        @keyup="validateList"
                      ></v-text-field>
                    </div>
                    <div v-else>
                      <v-switch
                        v-model="item.value"
                        label="Not Ok/ Ok"
                        class="ma-0 pa-0"
                      ></v-switch>
                    </div>
                  </v-col>
                </v-row>
              </v-row>
            </div>
          </v-row>
        </v-card-text>
      </v-form>
    </v-card>
    <v-card class="mt-1" v-if="productCode && productCode.length >= 8">
        <v-row class="mt-1">
          <v-col cols="12">
            <v-btn
              class="text-none mx-4"
              style="float: right;"
              color="success"
              @click="save"
              :disabled="!productCode || disableSave || !isValid"
            >
              {{$t('assemblyProduction.save')}}
            </v-btn>
          </v-col>
        </v-row>
    </v-card>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapGetters,
  mapMutations,
} from 'vuex';

export default {
  name: 'assembly-production',
  data() {
    return {
      productCode: null,
      selectedPlan: null,
      isValid: false,
      previousMachine: null,
      disableSave: true,
      cycleStart: null,
      showList: false,
      // textRules: [
      //   (v) => /^[a-zA-Z0-9,. '":;/-_&%]*$/.test(v)
      //     || 'Special characters not allowed.',
      // ],
    };
  },
  watch: {
  //   productCode() {
  //     this.disableSave = true;
  //   },
  },
  async created() {
    this.selectedPlan = await this.fetchPlanById(this.id);
    if (this.machineDetails === null) {
      await this.fetchMachine();
    }
    const { sequence } = this.machineDetails;
    if (sequence !== 1) {
      this.previousMachine = await this.fetchPreviousMachine((sequence - 1));
    }
    await this.fetchChecklistMaster();
  },
  computed: {
    ...mapState('assembly-production', ['loading', 'machineDetails']),
    ...mapState('helper', ['serverTime', 'selectedSubAsset', 'selectedOperator']),
    ...mapGetters('assembly-production', ['checklistToFill']),
    id() {
      return this.$route.params.id;
    },
    productionTrigger() {
      return this.machineDetails.productiontrigger.toUpperCase().trim();
    },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
    checkListData() {
      return this.checklistToFill.GENERAL;
    },
  },
  methods: {
    ...mapActions('assembly-production', [
      'fetchChecklistMaster',
      'saveData',
      'fetchPlanById',
      'fetchCycletimeEntry',
      'fetchPreviousMachine',
      'fetchMachine',
      'fetchChecklist',
      'createBulkRecords',
      'agigingAndLeadTime',
      'fetchOnHoldData',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
    async checks() {
      // this.disableSave = true;
      if (this.previousMachine && this.previousMachine.checklistrequired) {
        const checklistFilled = await this.fetchChecklist({
          mac: this.previousMachine.machinename,
          code: this.productCode,
          planId: this.selectedPlan.planid,
        });
        if (!checklistFilled) {
          const message = `Checklist not filled at - '${this.previousMachine.machinename}'`;
          this.setAlert({
            show: true,
            type: 'warning',
            message,
          });
          this.reset();
          return false;
        }
      }
      // await this.fetchSavedChecklist(this.productCode);
      const isProduced = await this.fetchCycletimeEntry({
        machineName: this.selectedSubAsset,
        productCode: this.productCode,
      });
      if (isProduced && isProduced.length) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'alreadyProduced',
        });
        this.reset();
        return false;
      }
      const isOnHold = await this.fetchOnHoldData({
        machineName: this.selectedSubAsset,
        productCode: this.productCode,
        planId: this.selectedPlan.planid,
      });
      if (isOnHold) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'observationError',
        });
        this.reset();
        return false;
      }
      // this.disableSave = false;
      this.showList = true;
      await this.getServerTime();
      this.cycleStart = new Date(this.serverTime).getTime();
      return true;
    },
    async save() {
      await this.getServerTime();
      let pCode = this.productCode;
      const cyclestarttime = this.cycleStart;
      const cycleendtime = new Date(this.serverTime).getTime();
      const cycletimeinms = cycleendtime - cyclestarttime;
      const cycletimeduration = Math.floor((cycletimeinms / 1000));
      const [stdCT] = this.selectedPlan.machinedetails
        .filter((mac) => mac.machinename === this.selectedSubAsset);
      const {
        isproduction,
        isdowntime,
        isrejection,
        sequence,
      } = this.machineDetails;
      const clRecord = await this.saveData({
        plan: this.selectedPlan,
        // code: this.productCode,
        code: pCode,
      });
      let ctRecord = true;
      if (this.productionTrigger === 'CHECKLIST') {
        const cycletimeData = {
          ...this.selectedPlan,
          cyclestarttime,
          cycleendtime,
          cycletimeinms,
          cycletimeduration,
          quantity: 1,
          cavity: 1,
          activecavity: 1,
          purge: false,
          timestamp: new Date(this.serverTime).getTime(),
          // productcode: this.productCode,
          productcode: pCode,
          machinename: this.selectedSubAsset,
          stdcycletime: stdCT.stdcycletime || 1,
          isproduction,
          isdowntime,
          isrejection,
          sequence,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        // eslint-disable-next-line no-underscore-dangle
        delete cycletimeData._id;
        delete cycletimeData.machinedetails;
        delete cycletimeData.createdTimestamp;
        delete cycletimeData.elementId;
        delete cycletimeData.elementName;
        delete cycletimeData.modifiedtimestamp;
        delete cycletimeData.questions;
        ctRecord = await this.createBulkRecords({
          elementName: 'cycletime',
          payload: [cycletimeData],
        });
        this.agigingAndLeadTime({
          // productCode: this.productCode,
          productcode: pCode,
          plan: this.selectedPlan,
          machineDetails: this.machineDetails,
          timestamp: new Date(this.serverTime).getTime(),
        });
      }
      if (clRecord && ctRecord) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'recordCreated',
        });
        this.reset();
        pCode = null;
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'recordCreationError',
        });
      }
    },
    reset() {
      this.productCode = null;
    },
    validateList() {
      // eslint-disable-next-line no-plusplus
      for (let index = 0; index < this.checkListData.length; index++) {
        const element = this.checkListData[index];
        if (!element.value) {
          this.disableSave = true;
          break;
        } else {
          this.disableSave = false;
        }
      }
      // this.checkListData.forEach((element) => {
      //   if (!element.value) {
      //     this.disableSave = true;
      //   } else {
      //     this.disableSave = false;
      //   }
      // });
    },
  },
};
</script>

<style scoped>
.checklistHeader{
  background: green;
  color: #fff;
  width: 100%;
  font-weight: bold;
}

.inputClass{
  height: 60px;
  margin: 0px;
}
</style>
