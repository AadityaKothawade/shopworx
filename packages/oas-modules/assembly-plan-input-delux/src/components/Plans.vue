<template>
  <div>
    <div>
      <v-btn
          color="primary"
          class="white--text"
          @click="$router.push({
            name: 'assemblyForm',
          })"
        >
        <v-icon left small>mdi-arrow-right</v-icon>
        Scan QR
      </v-btn>
    </div>
    <div>
      <v-card style="height:100%">
        <v-card-text class="px-0">
        </v-card-text>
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
              class="scrollable-table"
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
          </v-data-table>
        </v-card-text>
      </v-card>
    </div>
  </div>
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
      text: this.$t('Type'),
      value: 'materialdescription',
      sortable: true,
    },
    {
      text: this.$t('sapQuantity'),
      value: 'requirementquantity',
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
      text: this.$t('scheduledDate'),
      value: 'scheduleddate',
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
    ...mapActions('assemblyplaninput', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine']),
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
.scrollable-table {
  height: 90%; /* Adjust the height as needed */
  overflow-y: auto;
}
.planCompleteClass {
  background-color: #21c77b;
}
</style>
