<template>
  <div>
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
    <div v-if="!bomLoading && !bomList.length">
      <no-bom/>
    </div>
    <v-card class="mt-1" v-else-if="!bomLoading">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-row no-gutters>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('assemblyProduction.productCode')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-text-field
              outlined
              dense
              v-model="productCode"
              required
              ref="productInput"
              @keyup.enter="checks"
              @keyup.tab="checks"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('assemblyProduction.childPartCode')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-text-field
              outlined
              dense
              :disabled="nextChildPart === ''"
              v-model="childPartCode"
              required
              ref="childPartInput"
              @keyup.enter="scanNextPart"
              @keyup.tab="scanNextPart"
            ></v-text-field>
          </v-col>
          <v-col cols="4">
            <div class="black--text ml-4 mt-2 subtitle-1">
              {{$t('assemblyProduction.nextPart')}} :
              <span class="red--text">{{nextChildPart}} </span>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card-actions class="ma-0">
        <v-spacer></v-spacer>
        <v-btn
          class="text-none"
          color="primary"
          @click="reset"
          :loading="saving"
        >
          {{$t('assemblyProduction.clear')}}
        </v-btn>
        <v-btn
          class="text-none"
          color="primary"
          @click="save"
          :disabled="!childPartData.length || counter < this.bomList.length"
          :loading="saving"
        >
        {{$t('assemblyProduction.save')}}
        </v-btn>
      </v-card-actions>
    </v-card>
    <v-card class="mt-1" v-if="childPartData.length">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-data-table
          :items="childPartData"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
          :item-class="itemRowBackground"
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ item, index }">
            <v-btn
              small
              color="secondary"
              @click="deleteRow(index)"
            >
              <v-icon left small>mdi-cancel</v-icon>
              {{ $t('assemblyProduction.remove') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
  </div>
</template>

<script>
import { mapActions, mapState, mapMutations } from 'vuex';
import NoBom from './NoBom.vue';

export default {
  name: 'ChildPart',
  components: {
    NoBom,
  },
  data() {
    return {
      bomLoading: true,
      selectedPlan: null,
      previousMachine: null,
      bomList: [],
      productCode: '',
      childPartCode: '',
      nextChildPart: '',
      counter: 0,
      childPartData: [],
      saving: false,
      headers: [
        {
          text: 'Product Code',
          value: 'productcode',
          sortable: false,
        },
        {
          text: 'Child Part Name',
          value: 'childpartname',
          sortable: false,
        },
        {
          text: 'Child Part Number',
          value: 'childpartnumber',
          sortable: false,
        },
        {
          text: 'Child Part Code',
          value: 'childpartcode',
          sortable: false,
        },
        {
          text: 'Quantity',
          value: 'quantity',
          sortable: false,
        },
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
      cycleStart: null,
    };
  },
  computed: {
    ...mapState('helper', ['serverTime', 'selectedSubAsset', 'selectedOperator']),
    ...mapState('assembly-production', ['machineDetails']),
    id() {
      return this.$route.params.id;
    },
    productionTrigger() {
      return this.machineDetails.productiontrigger.toUpperCase().trim() || 'CHILDPART';
    },
  },
  async created() {
    this.selectedPlan = await this.fetchPlanById(this.id);
    if (this.machineDetails === null) {
      await this.fetchMachine();
    }
    const { sequence } = this.machineDetails;
    if (this.selectedPlan) {
      this.bomList = await this.fetchBomList(this.selectedPlan);
    }
    await this.getServerTime();
    this.cycleStart = new Date(this.serverTime).getTime();
    if (sequence !== 1) {
      this.previousMachine = await this.fetchPreviousMachine((sequence - 1));
    }
    this.bomLoading = false;
    setTimeout(() => {
      this.$refs.productInput.focus();
    }, 200);
  },
  methods: {
    ...mapActions('assembly-production', [
      'fetchPlanById',
      'fetchBomList',
      'createBulkRecords',
      'fetchMachine',
      'fetchChildPart',
      'fetchPreviousMachine',
      'fetchChecklist',
      'agigingAndLeadTime',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
    async checks() {
      const isProduced = await this.fetchChildPart({
        productCode: this.productCode,
        planId: this.selectedPlan.planid,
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
      // TODO: Check previous machine on hold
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
      this.scanChildPart();
      return true;
    },
    setNextPart(counter) {
      if (this.bomList[counter]) {
        this.nextChildPart = this.bomList[counter].childpartname;
      } else {
        this.nextChildPart = this.$t('assemblyProduction.scanComplete');
      }
    },
    async scanChildPart() {
      await this.getServerTime();
      this.cycleStart = new Date(this.serverTime).getTime();
      this.counter = 0;
      this.setNextPart(this.counter);
      setTimeout(() => {
        this.$refs.childPartInput.focus();
      }, 200);
    },
    async scanNextPart() {
      if (this.childPartCode !== '') {
        let isValidChildPart = true;
        if (this.bomList[this.counter].isvalidate) {
          if (!this.childPartCode.includes(this.bomList[this.counter].barcode)) {
            isValidChildPart = false;
          }
        }
        await this.getServerTime();
        const childPartRow = {
          planid: this.selectedPlan.planid,
          partname: this.selectedPlan.partname,
          linename: this.selectedPlan.linename,
          model: this.selectedPlan.model,
          customer: this.selectedPlan.customer,
          productcode: this.productCode,
          childpartname: this.bomList[this.counter].childpartname,
          childpartnumber: this.bomList[this.counter].childpartnumber,
          machinename: this.bomList[this.counter].machinename,
          childpartcode: this.childPartCode,
          costperpiece: this.bomList[this.counter].costperpiece,
          quantity: this.bomList[this.counter].quantity,
          sequence: this.bomList[this.counter].sequence,
          isvalid: isValidChildPart,
          tool: this.bomList[this.counter].tool,
          timestamp: new Date(this.serverTime).getTime(),
          assetid: this.selectedPlan.assetid,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        this.childPartData.push(childPartRow);
        this.childPartCode = '';
        this.counter += 1;
        if (this.childPartData.length === this.bomList.length) {
          this.counter = this.bomList.length;
        }
      }
      this.setNextPart(this.counter);
    },
    async reset() {
      this.productCode = '';
      this.childPartCode = '';
      this.counter = 0;
      this.childPartData = [];
      setTimeout(() => {
        this.$refs.productInput.focus();
      }, 200);
      this.nextChildPart = '';
    },
    async save() {
      await this.getServerTime();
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
      const cpRecord = await this.createBulkRecords({
        elementName: 'childparts',
        payload: this.childPartData,
      });
      let ctRecord = true;
      if (this.productionTrigger === 'CHILDPART') {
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
          productcode: this.productCode,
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
          productCode: this.productCode,
          plan: this.selectedPlan,
          machineDetails: this.machineDetails,
          timestamp: new Date(this.serverTime).getTime(),
        });
      }
      if (cpRecord && ctRecord) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'recordCreated',
        });
        this.reset();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'recordCreationError',
        });
      }
    },
    itemRowBackground(item) {
      if (!item.isvalid) {
        return 'red';
      }
      return 'white';
    },
    deleteRow(index) {
      this.childPartData.splice(index, 1);
      this.nextChildPart = this.bomList[index].childpartname;
      this.counter = index;
      this.setNextPart(index);
    },
  },
};
</script>
