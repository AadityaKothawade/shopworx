<template>
  <div>
    <div>
      <v-card-text>
        <v-row>
          <v-col cols="10">
          </v-col>
          <v-col cols="2">
            <date-range-picker @setPlanslist="fetchPlans()"/>
          </v-col>
        </v-row>
      </v-card-text>
      <v-card style="height:100%">
        <v-card-text class="px-0">
          <v-data-table
              :items="plans"
              :headers="headers"
              item-key="_id"
              :loading="loading"
              disable-pagination
              hide-default-footer
              fixed-header
              height="calc(100vh - 112px)"
              :item-class="itemRowBackground"
          >
              <template #loading>
              Fetching plans...
              </template>
              <template #no-data>
                <v-container fill-height>
                    <v-row
                    align="center"
                    justify="center"
                    >
                    <v-col cols="5" align="center">
                        <v-img
                        :src="require(`@shopworx/assets/illustrations/${notFoundIllustration}.svg`)"
                        contain
                        />
                    </v-col>
                    <v-col cols="12" align="center">
                        <span class="headline">
                        No plans available for the machine!
                        </span>
                    </v-col>
                    </v-row>
                </v-container>
              </template>
              <template v-slot:[`item.sortindex`]="{ item }">
                <v-row style="marginTop: 0.5%">
                  <v-col cols="6">
                    <v-text-field
                      dense
                      outlined
                      type="number"
                      v-model="item.sortindex"
                      @change="updateIndex(item)"
                      align="center"
                      class="text-center"
                    ></v-text-field>
                  </v-col>
                </v-row>
              </template>
              <template #item.actions="{ item, index }">
                <v-row>
                  <v-col cols="3" align="left">
                    <v-tooltip bottom>
                      <template #activator="{ on: start }">
                        <v-btn
                          color="primary"
                          small
                          fab
                          v-on="{ ...start }"
                          v-if="item.planstatus === 'notStarted'"
                          class="pl-3 white--text"
                          @click="$router.push({
                            name: 'assemblyForm',
                            params: { id: item._id, selectedItem: item, index: index }
                          })"
                        >
                        <v-icon left small>mdi-play</v-icon>
                        </v-btn>
                      </template>
                      <span class="text-center">
                        {{ $t('startPlan') }}
                      </span>
                    </v-tooltip>
                  </v-col>
                  <v-col cols="3" style="margin-left:5px" align="left">
                    <v-tooltip bottom>
                      <template #activator="{ on: stop }">
                        <v-btn
                          color="primary"
                          small
                          fab
                          v-on="{ ...stop }"
                          class="pl-3 white--text"
                          @click="openMaterialpopup(item)">
                          <v-icon left small>mdi-page-previous</v-icon>
                        </v-btn>
                      </template>
                      <span class="text-center">
                          {{ $t('rollback') }}
                      </span>
                    </v-tooltip>
                  </v-col>
                  <v-col cols="3" style="margin-left:5px" align="left">
                    <v-tooltip bottom>
                    <template #activator="{ on: complete }">
                      <v-btn
                        color="warning"
                        small
                        fab
                        v-on="{ ...complete }"
                        class="pl-3 white--text"
                        @click="compPlan(item)">
                        <v-icon left small>mdi-stop</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                        {{ $t('completePlan') }}
                    </span>
                  </v-tooltip>
                  </v-col>
                </v-row>
              </template>
          </v-data-table>
        </v-card-text>
      </v-card>
      <auth-by-role role="ADMIN" :openAuthDialog="openAuthDialog"
        @updateOpenAuthDialog="openAuthDialog=false" @success="successResponse" />
      <show-material-modal
        ref="showMaterialRef"
        :materialTypeQuantity="listOfAllParts"
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';
import ShowMaterialModal from '../components/ShowMaterialModal.vue';
import DateRangePicker from '../components/DateRangePicker.vue';
import AuthByRole from '../../../../ui-components/widgets/Auth/AuthByRole.vue';
// import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Plans',
  inject: ['theme'],
  data() {
    return {
      headers: [],
      listOfAllParts: [],
      openAuthDialog: false,
      selectedPlan: {},
      sortIndex: 0,
    };
  },
  components: {
    ShowMaterialModal,
    DateRangePicker,
    AuthByRole,
  },
  async created() {
    this.headers = [{
      text: this.$t('productionOrderNo'),
      value: 'productionorderno',
      sortable: true,
    }, {
      text: this.$t('reservationNo'),
      value: 'reservationnumber',
      sortable: true,
    },
    {
      text: this.$t('batchType'),
      value: 'batchtype',
      sortable: true,
    },
    {
      text: this.$t('fgcode'),
      value: 'fgcode',
      sortable: true,
    },
    {
      text: this.$t('fgquantity'),
      value: 'fgquantity',
      sortable: true,
    },
    {
      text: this.$t('fgdescription'),
      value: 'fgdescription',
      sortable: true,
    },
    {
      text: this.$t('priority'),
      value: 'sortindex',
      sortable: true,
    },
    {
      text: this.$t('producedQuantity'),
      value: 'producedfgquantity',
      sortable: true,
    },
    {
      text: this.$t('rejectedQuantity'),
      value: 'rejectedquantity',
      sortable: true,
    },
    {
      text: this.$t('balanceQuantity'),
      value: 'balancefgquantity',
      sortable: true,
    },
    {
      text: this.$t('scheduledDate'),
      value: 'scheduleddate',
      sortable: true,
    },
    {
      text: this.$t('action'),
      value: 'actions',
      sortable: true,
    }];
    const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
    if (machineDetails.machinename === 'Assembly') {
      await this.fetchMachine();
      await this.fetchPlans();
      if (this.plans && this.plans.length) {
        this.setPlans([...this.plans].sort((a, b) => a.sortindex - b.sortindex));
      }
    }
    await this.getMe();
  },
  computed: {
    ...mapState('assemblyplaninput', ['loading', 'plans', 'allPlans', 'machineDetails']),
    ...mapState('helper', ['selectedAsset', 'assetKey', 'serverTime']),
    ...mapState('user', ['me']),
    // productionTrigger() {
    //   return this.machineDetails.productiontrigger.toUpperCase().trim() || 'childpart';
    // },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
    // Compute the sorted items based on the index
  },
  methods: {
    ...mapActions('assemblyplaninput', ['fetchPlans', 'startPlan', 'postSAPRecords', 'fetchMachine', 'fetchProductionByDetails', 'updateRecord']),
    ...mapActions('user', ['getMe']),
    ...mapActions('helper', ['getServerTime', 'setAlert']),
    ...mapMutations('assemblyplaninput', ['setPlans']),
    itemRowBackground(item) {
      if (item.isComplete) {
        return 'planCompleteClass';
      }
      return '';
    },
    async updateIndex(updatedPlan) {
      const oldIndex = this.plans.find((plan) => plan.productionorderno
        === updatedPlan.productionorderno).sortindex;
      const newIndex = Number(updatedPlan.sortindex);
      // console.log('oldIndex', oldIndex);
      // console.log('newIndex', newIndex === oldIndex);
      // Ensure the new index is within valid range
      if (newIndex < 1 || newIndex > this.plans.length) {
        updatedPlan.sortindex = oldIndex;
        return;
      }
      // Update plans locally before committing
      let updatedPlans = [...this.plans];
      // Remove the plan being moved
      updatedPlans = updatedPlans.filter((plan) => plan.productionorderno
        !== updatedPlan.productionorderno);
      // Insert the updated plan at the new index
      updatedPlans.splice(newIndex - 1, 0, updatedPlan);
      // Adjust indices to maintain a continuous sequence
      updatedPlans = updatedPlans.map((plan, i) => ({
        ...plan,
        sortindex: i + 1,
      }));
      // Commit the updated plans to the store
      const allPlansObj = [...this.allPlans];
      const updatedProdRecords = [];
      allPlansObj.forEach((obj) => {
        const findObj = updatedPlans.find((ele) => ele.productionorderno
          === obj.productionorderno);
        if (findObj) {
          obj.sortindex = findObj.sortindex;
        }
        const updateProdObj = {
          id: obj._id,
          sortindex: parseInt(obj.sortindex, 10),
        };
        updatedProdRecords.push(updateProdObj);
      });
      await this.updateRecord(updatedProdRecords);
      this.setPlans(updatedPlans);
    },
    async openMaterialpopup(item) {
      const records = await this.fetchProductionByDetails({
        productionorderno: item.productionorderno,
        fgcode: item.fgcode,
        stagename: this.machineDetails.machinename,
      });
      if (records && records.length) {
        this.listOfAllParts = records;
        this.$refs.showMaterialRef.openDialog();
      }
    },
    async successResponse() {
      if (await this.$root.$confirm.open(
        'Complete Plan',
        `Are you sure you want to complete plan ${this.selectedPlan.productionorderno}?`,
      )) {
        await this.getServerTime();
        const records = await this.fetchProductionByDetails({
          productionorderno: this.selectedPlan.productionorderno,
          fgcode: this.selectedPlan.fgcode,
          stagename: this.machineDetails.machinename,
        });
        // console.log('records', records);
        if (records && records.length) {
          const currentyear = new Date(this.serverTime).getFullYear();
          const currentMonth = new Date(this.serverTime).getMonth() + 1 < 10
            ? `0${new Date(this.serverTime).getMonth() + 1}` : new Date(this.serverTime).getMonth() + 1;
          const currentdate = new Date(this.serverTime).getDate();
          const postRecordsSAP = [];
          const updatedDataSub = [];
          records.forEach((element) => {
            const updatebalancequantity = parseFloat(element.balancequantity)
              - parseFloat(element.balancequantity);
            const updatePayloadObject = {
              id: element._id,
              balancequantity: updatebalancequantity,
              planstatus: 'complete',
              balancefgquantity: 0,
            };
            updatedDataSub.push(updatePayloadObject);
            const sapRejectionPayload = {
              postingdate: `${currentdate}.${currentMonth}.${currentyear}`,
              frommaterial: element.materialnumber,
              fromplant: element.plant === null || undefined ? 0
                : element.plant,
              fromstoragelocation: element.storagelocation,
              frombatch: element.batchnumber,
              movementtype: '311',
              quantity: parseFloat(element.balancequantity),
              tomaterial: element.materialnumber,
              toplant: element.plant === null || undefined ? 0
                : element.plant,
              tostoragelocation: 'Z777',
              tobatch: element.batchnumber,
            };
            postRecordsSAP.push(sapRejectionPayload);
          });
          // console.log('updatedDataSub', updatedDataSub);
          // console.log('postRecordsSAP', postRecordsSAP);
          const updateAsemblyRecords = await this.updateRecord(updatedDataSub);
          if (updateAsemblyRecords) {
            await this.postSAPRecords({
              data: postRecordsSAP,
              filetype: 'rollback',
            });
            this.setAlert({
              show: true,
              type: 'success',
              message: 'DATA_ROLLBACK',
            });
          }
        }
      }
      return true;
    },
    async compPlan(item) {
      this.selectedPlan = item;
      this.openAuthDialog = true;
    },
  },
};
</script>

<style>
.planCompleteClass {
  background-color: #21c77b;
}
</style>
