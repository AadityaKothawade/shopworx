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
                  <v-col cols="6" style="margin-left:10px" align="left">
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
                </v-row>
              </template>
          </v-data-table>
        </v-card-text>
      </v-card>
      <show-material-modal
        ref="showMaterialRef"
        :materialTypeQuantity="listOfAllParts"
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import ShowMaterialModal from '../components/ShowMaterialModal.vue';
import DateRangePicker from '../components/DateRangePicker.vue';
// import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Plans',
  inject: ['theme'],
  data() {
    return {
      headers: [],
      listOfAllParts: [],
    };
  },
  components: {
    ShowMaterialModal,
    DateRangePicker,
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
    }
  },
  computed: {
    ...mapState('assemblyplaninput', ['loading', 'plans', 'machineDetails']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
    // productionTrigger() {
    //   return this.machineDetails.productiontrigger.toUpperCase().trim() || 'childpart';
    // },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('assemblyplaninput', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine', 'fetchProductionByDetails']),
    itemRowBackground(item) {
      if (item.isComplete) {
        return 'planCompleteClass';
      }
      return '';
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
    async stopPlan(planId) {
      if (await this.$root.$confirm.open(
        'Complete Plan',
        `Are you sure you want to complete plan: ${planId}?`,
      )) {
        return true;
      }
      return true;
    },
  },
};
</script>

<style>
.planCompleteClass {
  background-color: #21c77b;
}
</style>
