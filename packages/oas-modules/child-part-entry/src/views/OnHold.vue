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
              @click="$router.push({ name: 'childPart' })"
            >
              <v-icon left>mdi-arrow-left</v-icon>
              Back
            </v-btn>
          </v-col>
          <v-col cols="2">
            <div class="white--text">
              {{$t('planId')}} : <span v-if="selectedPlan">{{selectedPlan.planid}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('model')}} : <span v-if="selectedPlan">{{selectedPlan.model}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('customer')}} : <span v-if="selectedPlan">{{selectedPlan.customer}}</span>
            </div>
          </v-col>
          <v-col cols="3">
            <div class="white--text">
              {{$t('productCode')}} : <span >{{productCode}}</span>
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
              {{$t('selectChildPart')}}
            </div>
          </v-col>
          <v-col cols="4">
            <v-autocomplete
              clearable
              :items="bomList"
              return-object
              outlined
              dense
              item-text="childpartname"
              v-model="selectedChildPart"
              multiple
              small-chips
              class="noOverflow"
            ></v-autocomplete>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('selectReason')}}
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
                  <v-list-item-subtitle
                    v-text="selectedReason.item.category"
                  ></v-list-item-subtitle>
                </v-list-item-content>
              </template>
            </v-autocomplete>
          </v-col>
        </v-row>
        <v-row no-gutters class="mt-6">
          <v-col cols="2">
            <div class="black--text mt-2 subtitle-1">
              {{$t('remark')}}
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
      </v-card-text>
      <v-card-actions class="ma-0">
        <v-spacer></v-spacer>
        <v-btn
          class="text-none"
          color="primary"
          @click="save"
          :disabled="!selectedChildPart.length && !selectedReason"
          :loading="saving"
        >
        {{$t('save')}}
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
          <template #item.actions="{ item, index }">
            <v-btn
              small
              color="secondary"
              @click="acknowledge(item)"
            >
              <v-icon left small>mdi-cancel</v-icon>
              {{ $t('closeIssue') }}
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
            {{ $t('acknowledgement', { childpartname: selectedRecord.childpartname }) }}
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
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            @click="updateRecord"
          >
          {{ $t('update') }}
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
      saving: false,
      selectedChildPart: [],
      selectedReason: null,
      remark: '',
      selectedRecord: null,
      dialog: false,
      acknowledgement: '',
      headers: [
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
          text: 'Category',
          value: 'category',
          sortable: false,
        },
        {
          text: 'Reason',
          value: 'reason',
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
    ...mapState('child-part-entry', ['machineDetails', 'holdReasons', 'onHoldData']),
    id() {
      return this.$route.params.id;
    },
    productCode() {
      return this.$route.params.code;
    },
  },
  async created() {
    await this.fetchHoldReasons();
    this.selectedPlan = await this.fetchPlanById(this.id);
    if (this.machineDetails === null) {
      this.fetchMachine();
    }
    if (this.selectedPlan) {
      this.bomList = await this.fetchBomList(this.selectedPlan);
    }
    await this.fetchOnHoldData(this.productCode);
    this.bomLoading = false;
  },
  methods: {
    ...mapActions('child-part-entry', [
      'fetchPlanById',
      'fetchBomList',
      'createBulkRecords',
      'fetchMachine',
      'fetchHoldReasons',
      'fetchOnHoldData',
      'updateOnHoldRecordById',
    ]),
    ...mapActions('helper', ['getServerTime']),
    ...mapMutations('helper', ['setAlert']),
    async save() {
      const payload = [];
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
      this.selectedChildPart.forEach((data) => {
        const {
          childpartname,
          childpartnumber,
          quantity,
          costperpiece,
          sequence,
          tool,
        } = data;
        payload.push({
          machinename: this.selectedSubAsset,
          productcode: this.productCode,
          childpartname,
          childpartnumber,
          quantity,
          costperpiece,
          sequence,
          tool,
          reason,
          reasoncode,
          category,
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
        });
      });
      const ohRecord = await this.createBulkRecords({
        elementName: 'onhold',
        payload,
      });
      if (ohRecord) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'recordCreated',
        });
        this.reset();
        await this.fetchOnHoldData(this.productCode);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'recordCreationError',
        });
      }
    },
    reset() {
      this.selectedChildPart = [];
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
