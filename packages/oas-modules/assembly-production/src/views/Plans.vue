<template>
  <v-data-table
    :items="plans"
    :headers="headers"
    item-key="_id"
    :loading="loading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 112px)"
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
    <template #item.actions="{ item }">
      <v-row
        align="center"
        justify="left"
      >
        <v-col cols="3" align="left">
          <v-tooltip bottom>
            <template #activator="{ on: start }">
              <v-btn
                color="secondary"
                small
                fab
                v-on="{ ...start }"
                class="ma-2 pl-3 white--text"
                v-if="item.status === 'notStarted'"
                @click="startPlan(item.planid)">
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
                class="ma-2 pl-3 white--text"
                v-if="item.status === 'inProgress'"
                @click="stopPlan(item.planid)">
                <v-icon left small>mdi-stop</v-icon>
              </v-btn>
            </template>
            <span class="text-center">
              {{ $t('stopPlan') }}
            </span>
          </v-tooltip>
        </v-col>
        <v-col cols="6" v-if="machineDetails !== null" align="left">
          <v-tooltip bottom>
            <template #activator="{ on: cp }">
              <v-btn
                color="accent"
                small
                fab
                v-on="{ ...cp }"
                class="ma-2 pl-3 white--text"
                :disabled="item.status === 'notStarted'"
                @click="$router.push({
                  name: 'childPart',
                  params: { id: item.planid }
                })">
                <v-icon left small>mdi-screwdriver</v-icon>
              </v-btn>
            </template>
            <span class="text-center">
              {{ $t('childPart') }}
            </span>
          </v-tooltip>
          <v-tooltip bottom>
              <template #activator="{ on: cl }">
                <v-btn
                  color="primary"
                  small
                  fab
                  v-on="{ ...cl }"
                  class="pl-3 white--text"
                  :disabled="item.status === 'notStarted'"
                  @click="$router.push({
                    name: 'productionChecklist',
                    params: { id: item.planid }
                  })"
                >
                  <v-icon left small>mdi-notebook-check-outline</v-icon>
                </v-btn>
              </template>
              <span class="text-center">
                {{ $t('checklist') }}
              </span>
            </v-tooltip>
        </v-col>
      </v-row>
    </template>
  </v-data-table>
</template>

<script>
import { mapState, mapActions } from 'vuex';
// import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Plans',
  data() {
    return {
      headers: [],
    };
  },
  async created() {
    this.headers = [{
      text: this.$t('planid'),
      value: 'planid',
      sortable: true,
    }, {
      text: this.$t('assetName'),
      value: `${this.assetKey}`,
      sortable: true,
    }, {
      text: this.$t('part'),
      value: 'partname',
      sortable: true,
    }, {
      text: this.$t('model'),
      value: 'model',
      sortable: true,
    }, {
      text: this.$t('customer'),
      value: 'customer',
      sortable: true,
    }, {
      text: this.$t('dispatchLocation'),
      value: 'dispatchlocation',
      sortable: true,
    },
    {
      text: this.$t('plannedQuantity'),
      value: 'plannedquantity',
      sortable: true,
      // align: 'right',
      // width: '5%',
    }, {
      text: this.$t('action'),
      value: 'actions',
      sortable: true,
    }];
    // if (this.assetKey === 'linename') {
    // } else {
    //   this.headers = [{
    //     text: 'Plan ID',
    //     value: 'planid',
    //     sortable: true,
    //   }, {
    //     text: 'Asset Name',
    //     value: `${this.assetKey}`,
    //     sortable: true,
    //   }, {
    //     text: 'Part',
    //     value: 'partname',
    //     sortable: true,
    //   },
    //   {
    //     text: 'PLANNED QTY',
    //     value: 'plannedquantity',
    //     sortable: true,
    //     // align: 'right',
    //     // width: '5%',
    //   }, {
    //     text: 'Action',
    //     value: 'actions',
    //     sortable: true,
    //   }];
    // }
    await this.fetchMachine();
    this.fetchPlans({ key: this.assetKey, value: this.selectedAsset });
  },
  computed: {
    ...mapState('assembly-production', ['loading', 'plans', 'machineDetails']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
    productionTrigger() {
      return this.machineDetails.productiontrigger.toUpperCase().trim() || 'childpart';
    },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('assembly-production', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine']),
    async stopPlan(planId) {
      if (await this.$root.$confirm.open(
        'Complete Plan',
        `Are you sure you want to complete plan: ${planId}?`,
      )) {
        await this.completePlan(planId);
      }
    },
  },
};
</script>
