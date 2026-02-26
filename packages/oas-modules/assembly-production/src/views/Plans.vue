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
    <template #item.actions="{ item }">
      <v-row
        align="center"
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
              {{ $t('assemblyProduction.startPlan') }}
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
                :disabled="checkIsEnable(item.plannedQuantity,item.produced)"
                @click="stopPlan(item.planid)">
                <v-icon left small>mdi-stop</v-icon>
              </v-btn>
            </template>
            <span class="text-center">
              {{ $t('assemblyProduction.stopPlan') }}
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
                {{ $t('assemblyProduction.checklist') }}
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
      isPlanCompleted: true,
    };
  },
  async created() {
    this.headers = [{
      text: this.$t('assemblyProduction.planId'),
      value: 'planid',
      sortable: true,
    }, {
      text: this.$t('assemblyProduction.part'),
      value: 'partname',
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('assemblyProduction.model'),
      value: 'model',
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('assemblyProduction.customer'),
      value: 'customer',
      sortable: true,
      width: '10%',
    }, {
      text: this.$t('assemblyProduction.dispatchLocation'),
      value: 'dispatchlocation',
      sortable: true,
      width: '10%',
    },
    {
      text: this.$t('assemblyProduction.plannedQuantity'),
      value: 'plannedquantity',
      sortable: true,
    },
    {
      text: this.$t('assemblyProduction.produced'),
      value: 'produced',
      sortable: true,
    }, {
      text: this.$t('assemblyProduction.action'),
      value: 'actions',
      sortable: true,
    }];
    await this.fetchMachine();
    this.fetchPlans({ key: this.assetKey, value: this.selectedAsset });
  },
  computed: {
    ...mapState('assembly-production', ['loading', 'plans', 'machineDetails']),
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
    ...mapActions('assembly-production', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine']),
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
        await this.completePlan(planId);
      }
    },
    checkIsEnable(planned, produced) {
      if (planned === produced && this.selectedAsset === 'Quality Assurance') {
        return false;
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
