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
                <v-col cols="3"
                  align="left" v-if="selectedSubAsset === 'Grinding'
                    && me.role.roleName === 'admin'">
                  <v-tooltip bottom>
                    <template #activator="{ on: roll }">
                      <v-btn
                        color="primary"
                        small
                        fab
                        v-on="{ ...roll }"
                        v-if="(item.planstatus === 'notStarted') || (item.isrejectionentered
                          && item.isrejectionentered === true)"
                        class="pl-3 white--text"
                        @click="rollbackPlan(item._id, item)"
                      >
                      <v-icon left small>mdi-arrow-left-bold</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                      {{ $t('rollBack') }}
                    </span>
                  </v-tooltip>
                </v-col>
                <v-col cols="3" align="left" style="margin-left: 2%;">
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
                          name: 'productionForm',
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
                  <v-tooltip v-if="me.role.roleName === 'admin'" bottom>
                    <template #activator="{ on: stop }">
                      <v-btn
                        color="warning"
                        small
                        fab
                        v-on="{ ...stop }"
                        class="pl-3 white--text"
                        v-if="item.planstatus === 'inProgress'"
                        @click="stopPlan(item._id, item, index)">
                        <v-icon left small>mdi-stop</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                        {{ $t('stopPlan') }}
                    </span>
                  </v-tooltip>
                </v-col>
                <v-col cols="3" align="left">
                  <v-tooltip bottom>
                    <template #activator="{ on: cp }">
                      <v-btn
                        color="accent"
                        small
                        fab
                        v-on="{ ...cp }"
                        class="pl-3 white--text"
                        style="margin-left: 50%;"
                        v-if="item.planstatus === 'inProgress'"
                        @click="$router.push({
                          name: 'productionForm',
                          params: { id: item._id, selectedItem: item, index: index }
                        })">
                        <v-icon left small>mdi-qrcode-scan</v-icon>
                      </v-btn>
                    </template>
                    <span class="text-center">
                      {{ $t('productionEntry') }}
                    </span>
                  </v-tooltip>
                </v-col>
              </v-row>
            </template>
            <template #item.standarddescription="{ item }">
              <v-card-text>
                <span>{{item.standarddescription !== undefined || null || '' ? item
                  .standarddescription : item.materialdescription}}
                </span>
              </v-card-text>
            </template>
        </v-data-table>
      </v-card-text>
    </v-card>
</template>

<script>
import { mapState, mapActions, mapMutations } from 'vuex';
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
    },
    {
      text: this.$t('fgcode'),
      value: 'fgcode',
      sortable: false,
    },
    {
      text: this.$t('reservationNo'),
      value: 'reservationnumber',
      sortable: true,
    },
    {
      text: this.$t('binNo'),
      value: 'binnumber',
      sortable: true,
    },
    {
      text: this.$t('batchNo'),
      value: 'batchnumber',
      sortable: true,
    },
    {
      text: this.$t('batchType'),
      value: 'batchtype',
      sortable: true,
    },
    {
      text: this.$t('materialNo'),
      value: 'materialnumber',
      sortable: true,
    },
    {
      text: this.$t('materialDescri'),
      value: 'standarddescription',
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
      text: this.$t('balanceQuantity'),
      value: 'balancequantity',
      sortable: true,
    },
    {
      text: this.$t('action'),
      value: 'actions',
      sortable: true,
      width: '11%',
    }];
    await this.fetchMachine();
    await this.fetchPlans({
      key: this.assetKey,
      value: this.selectedAsset,
      stage: this.selectedSubAsset,
    });
    await this.getMe();
  },
  computed: {
    ...mapState('productiondelux', ['loading', 'plans', 'machineDetails']),
    ...mapState('helper', ['selectedAsset', 'assetKey', 'selectedSubAsset']),
    ...mapState('user', ['me']),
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
    ...mapActions('productiondelux', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine', 'rollBackPlan', 'updateSAPRecord', 'deleteRecord']),
    ...mapActions('user', ['getMe']),
    ...mapMutations('helper', ['setAlert']),
    itemRowBackground(item) {
      if (item.isComplete) {
        return 'planCompleteClass';
      }
      return '';
    },
    async stopPlan(id) {
      if (await this.$root.$confirm.open(
        'Complete Plan',
        'Are you sure you want to complete plan ?',
      )) {
        await this.completePlan(id);
      }
    },
    async rollbackPlan(itemid, selectedItem) {
      if (await this.$root.$confirm.open(
        'Rollback Plan',
        'Are you sure you want to rollback this material ?',
      )) {
        const records = await this.rollBackPlan(selectedItem);
        const saproductiondata = JSON.parse(JSON.stringify(records[0]));
        saproductiondata.balancequantity += selectedItem.balancequantity;
        saproductiondata.totaldispatchedquantity -= selectedItem.balancequantity;
        saproductiondata.totalbins -= 1;
        if (saproductiondata.requirementquantity === saproductiondata.balancequantity) {
          saproductiondata.planstatus = 'notStarted';
        } else {
          saproductiondata.planstatus = 'inProgress';
        }
        const updatePayload = {
          id: saproductiondata._id,
          payload: {
            totaldispatchedquantity: saproductiondata.totaldispatchedquantity,
            balancequantity: saproductiondata.balancequantity,
            totalbins: saproductiondata.totalbins,
            planstatus: saproductiondata.planstatus,
          },
        };
        const updateRecord = await this.updateSAPRecord(updatePayload);
        if (updateRecord) {
          const result = this.deleteRecord({
            id: itemid,
            name: 'production',
          });
          if (result) {
            this.setAlert({
              show: true,
              type: 'success',
              message: 'DATA_ROLLBACK',
            });
            await this.fetchPlans({
              key: this.assetKey,
              value: this.selectedAsset,
              stage: this.selectedSubAsset,
            });
          }
        }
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
