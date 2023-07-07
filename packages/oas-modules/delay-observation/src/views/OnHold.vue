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
              @click="$router.push({ name: 'delayObservation' })"
            >
              <v-icon left>mdi-arrow-left</v-icon>
              {{$t('delayObservation.back')}}
            </v-btn>
          </v-col>
          <v-col cols="2">
            <div class="white--text">
              {{$t('delayObservation.planId')}} :
              <span v-if="selectedPlan">{{selectedPlan.planid}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('delayObservation.model')}} :
              <span v-if="selectedPlan">{{selectedPlan.model}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('delayObservation.customer')}} :
               <span v-if="selectedPlan">{{selectedPlan.customer}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('delayObservation.part')}} :
              <span v-if="selectedPlan">{{selectedPlan.partname}}</span>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <v-card class="mt-1" v-if="selectedPlan">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-row no-gutters class="mt-6">
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('delayObservation.productCode')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-text-field
              outlined
              dense
              v-model="productCode"
              :rules="textInputRules"
              ref="textInputRef"
              @keyup.enter="checks"
              @keydown.tab="checks"
              @blur="checks"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('delayObservation.selectFGCode')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-radio-group
              v-model="selectedFGcode"
              class="mt-1"
              row
            >
              <v-radio
                label="Rework"
                value="Rework"
              ></v-radio>
              <v-radio
                label="Shortage"
                value="Shortage"
              ></v-radio>
            </v-radio-group>
          </v-col>
          <v-col v-if="selectedFGcode == 'Rework'" cols="2">
            <div class="black--text mt-2 ms-4 subtitle-1">
              {{$t('delayObservation.selectRework')}}
            </div>
          </v-col>
          <v-col v-if="selectedFGcode == 'Rework'" cols="4">
            <v-radio-group
              v-model="selectedRework"
              class="mt-1"
              row
            >
              <v-radio
                label="Supplier"
                value="Supplier"
              ></v-radio>
              <v-radio
                label="In-Process"
                value="In-Process"
              ></v-radio>
            </v-radio-group>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('delayObservation.selectReason')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-autocomplete
              outlined
              dense
              return-object
              :disabled="saving"
              hide-details="auto"
              item-text="reason"
              item-value="reason"
              :items="holdReasons"
              v-model="selectedReason"
            >
              <template #selection="selectedReason">
                {{ selectedReason.item.reasoncode }} | {{ selectedReason.item.reason }}
              </template>
              <template #item="selectedReason">
                <v-list-item-content>
                  <v-list-item-title>
                    {{ selectedReason.item.reason }}
                  </v-list-item-title>
                  <v-list-item-subtitle
                    v-text="selectedReason.item.reasoncode"
                  ></v-list-item-subtitle>
                </v-list-item-content>
              </template>
            </v-autocomplete>
          </v-col>
          <v-col cols="2">
            <div class="black--text ms-4 subtitle-1">
              {{$t('delayObservation.remark')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-text-field
              outlined
              dense
              v-model="remark"
            ></v-text-field>
          </v-col>
        </v-row>
        <v-row no-gutters class="mt-6">
        </v-row>
      </v-card-text>
      <v-card-actions class="ma-0">
        <v-spacer></v-spacer>
        <v-btn
          class="text-none"
          color="primary"
          @click="save"
          :disabled="isSaveDisabled"
          :loading="saving"
        >
        {{$t('delayObservation.save')}}
        </v-btn>
      </v-card-actions>
    </v-card>
    <v-card class="mt-1" v-if="onHoldData.length">
      <v-card-title class="pb-1"> </v-card-title>
      <v-card-text>
        <v-data-table
          :items="onHoldData"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
        >
          <!-- eslint-disable-next-line -->
          <template #item.starttime="{ item }">
              {{ new Date(item.starttime).toString().slice(0, 24) }}
          </template>
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ item, index }">
            <v-btn
              small
              color="secondary"
              @click="acknowledge(item)"
            >
              <v-icon left small>mdi-cancel</v-icon>
              {{ $t('delayObservation.closeIssue') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <v-dialog
      width="800"
      v-model="dialog">
      <v-card>
        <v-card-title>
          <span class="headline" v-if="selectedRecord">
            {{ $t('delayObservation.acknowledgement',
            { productCode: selectedRecord.productcode }) }}
          </span>
        </v-card-title>
        <v-card-text class="pb-0">
          <v-text-field
            label="Comment"
            v-model="acknowledgement"
          ></v-text-field>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialog = false" color="blue darken-1">
            {{$t('delayObservation.cancel')}}
          </v-btn>
          <v-btn
            color="primary"
            @click="updateRecord"
          >
          {{ $t('delayObservation.update') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { mapActions, mapState, mapMutations } from 'vuex';

export default {
  name: 'OnHold',
  components: {
  },
  data() {
    return {
      bomLoading: true,
      selectedPlan: null,
      bomList: [],
      productCode: '',
      saving: false,
      selectedFGcode: null,
      selectedRework: null,
      selectedReason: null,
      remark: '',
      selectedRecord: null,
      dialog: false,
      acknowledgement: '',
      textInputRules: [
        (value) => !!value || 'Required',
      ],
      headers: [
        {
          text: this.$t('delayObservation.productCode'),
          value: 'productcode',
          sortable: false,
        },
        {
          text: this.$t('delayObservation.type'),
          value: 'type',
          sortable: false,
        },
        {
          text: this.$t('delayObservation.category'),
          value: 'category',
          sortable: false,
        },
        {
          text: this.$t('delayObservation.reason'),
          value: 'reason',
          sortable: false,
        },
        {
          text: this.$t('delayObservation.reasonCode'),
          value: 'reasoncode',
          sortable: false,
        },
        {
          text: this.$t('delayObservation.startTime'),
          value: 'starttime',
          sortable: false,
        },
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
    };
  },
  computed: {
    ...mapState('helper', ['serverTime', 'selectedSubAsset', 'selectedOperator']),
    ...mapState('delay-observation', ['holdReasons', 'onHoldData']),
    id() {
      return this.$route.params.id;
    },
    isSaveDisabled() {
      let saveDisable = false;
      if (this.productCode === '') {
        saveDisable = true;
      }
      if (!this.selectedReason) {
        saveDisable = true;
      }
      return saveDisable;
    },
  },
  async created() {
    this.selectedPlan = await this.fetchPlanById(this.id);
    this.bomLoading = false;
  },
  watch: {
    async selectedRework() {
      if (this.selectedRework) {
        await this.fetchHoldReasons(this.selectedRework);
      }
    },
    async selectedFGcode() {
      if (this.selectedFGcode === 'Shortage') {
        await this.fetchHoldReasons('Supplier');
      }
    },
  },
  methods: {
    ...mapActions('delay-observation', [
      'fetchPlanById',
      'createRecord',
      'fetchMachine',
      'fetchHoldReasons',
      'fetchOnHoldData',
      'updateOnHoldRecordById',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
    async checks() {
      await this.fetchOnHoldData(this.productCode);
    },
    async updateRework(value) {
      if (value === null) {
        await this.fetchHoldReasons(value);
      }
    },
    async updateFgCode(value) {
      if (value === null) {
        await this.fetchHoldReasons(value);
      }
    },
    async save() {
      const {
        planid,
        partname,
        linename,
        model,
        variant,
        customer,
      } = this.selectedPlan;
      const { reason, reasoncode, category } = this.selectedReason;
      await this.getServerTime();
      const payload = {
        machinename: this.selectedSubAsset,
        productcode: this.productCode,
        reason,
        reasoncode,
        category,
        type: this.selectedFGcode,
        remark: this.remark,
        planid,
        partname,
        linename,
        model,
        variant,
        customer,
        starttime: new Date(this.serverTime).getTime(),
        timestamp: new Date(this.serverTime).getTime(),
        assetid: this.selectedPlan.assetid,
        status: 'inProgress',
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      };
      const ohRecord = await this.createRecord({
        elementName: 'onhold',
        payload,
      });
      if (ohRecord) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'recordCreated',
        });
        await this.fetchOnHoldData(this.productCode);
        this.reset();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'recordCreationError',
        });
      }
    },
    reset() {
      this.productCode = '';
      this.selectedFGcode = null;
      this.selectedRework = null;
      this.selectedReason = null;
      this.remark = '';
    },
    acknowledge(item) {
      this.selectedRecord = item;
      this.dialog = true;
    },
    async updateRecord() {
      const updated = await this.updateOnHoldRecordById({
        rec: this.selectedRecord,
        ack: this.acknowledgement,
      });
      if (updated) {
        this.dialog = false;
        await this.fetchOnHoldData(this.productCode);
      }
    },
  },
};
</script>
