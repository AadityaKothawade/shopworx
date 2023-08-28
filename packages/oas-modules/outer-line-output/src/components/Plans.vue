<template>
    <v-card style="height:100%">
      <v-card-text>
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
            <!-- eslint-disable-next-line -->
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
                        v-if="item.nextstagestatus === 'scheduled'"
                        class="pl-3 white--text"
                        @click="$router.push({
                          name: 'outerLineOutputForm',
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
                  <v-tooltip bottom>
                    <template #activator="{ on: stop }">
                      <v-btn
                        color="warning"
                        small
                        fab
                        v-on="{ ...stop }"
                        class="pl-3 white--text"
                        v-if="item.nextstagestatus === 'inProgress'"
                        @click="stopPlan(item._id, item, index)">
                        <v-icon left small>mdi-stop</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                        {{ $t('stopPlan') }}
                    </span>
                  </v-tooltip>
                </v-col>
                <v-col cols="6" align="left">
                  <v-tooltip bottom>
                    <template #activator="{ on: cp }">
                      <v-btn
                        color="accent"
                        small
                        fab
                        v-on="{ ...cp }"
                        class="pl-3 white--text"
                        style="margin-left: 50%;"
                        v-if="item.nextstagestatus === 'inProgress'"
                        @click="$router.push({
                          name: 'outerLineOutputForm',
                          params: { id: item._id, selectedItem: item, index: index }
                        })">
                        <v-icon left small>mdi-qrcode-scan</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                      {{ $t('scanqr') }}
                    </span>
                  </v-tooltip>
                </v-col>
              </v-row>
            </template>
            <!-- <template #item.actions="{ item, index }">
                <v-btn
                  color="primary"
                  small
                  fab
                  class="pl-3 white--text"
                  @click="$router.push({
                    name: 'outerLineOutputForm',
                    params: { id: item._id, selectedItem: item, index: index }
                  })"
                >
                <v-icon left small>mdi-play</v-icon>
              </v-btn>
            </template> -->
        </v-data-table>
      </v-card-text>
    </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';
// import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Plans',
  inject: ['theme'],
  data() {
    return {
      headers: [],
    };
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
      text: this.$t('batchNo'),
      value: 'batchnumber',
      sortable: true,
    },
    {
      text: this.$t('materialNo'),
      value: 'materialnumber',
      sortable: true,
    },
    {
      text: this.$t('materialDescription'),
      value: 'materialdescription',
      sortable: true,
    },
    {
      text: this.$t('scheduledDate'),
      value: 'scheduleddate',
      sortable: true,
    }, {
      text: this.$t('totalquantity'),
      value: 'requirementquantity',
      sortable: true,
    },
    {
      text: this.$t('issuedQuantity'),
      value: 'materialrecieved',
      sortable: true,
    },
    {
      text: this.$t('producedQuantity'),
      value: 'producedquantity',
      sortable: true,
    },
    {
      text: this.$t('rejectedQuantity'),
      value: 'rejectedquantity',
      sortable: true,
    },
    {
      text: this.$t('balanceQuantity'),
      value: 'balancequantity',
      sortable: true,
    },
    {
      text: this.$t('action'),
      value: 'actions',
      width: '9%',
      sortable: true,
    }];
    const machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
    if (machineDetails.machinename === 'Outer Output') {
      await this.fetchMachine();
      await this.fetchPlans();
    }
  },
  computed: {
    ...mapState('outerlineoutput', ['loading', 'plans', 'machineDetails']),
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
    ...mapActions('outerlineoutput', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine']),
    itemRowBackground(item) {
      if (item.isComplete) {
        return 'planCompleteClass';
      }
      return '';
    },
    async stopPlan(planId) {
      if (await this.$root.$confirm.open(
        'Complete Plan',
        `Are you sure you want to complete plan: ${planId}?`,
      )) {
        console.log(planId);
      }
    },
  },
};
</script>

<style>
.planCompleteClass {
  background-color: #21c77b;
}
</style>
