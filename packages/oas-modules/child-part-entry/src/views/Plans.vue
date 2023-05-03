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
        justify="center"
      >
        <v-col cols="6" align="center">
          <v-btn v-if="item.status === 'notStarted'"
          small color="secondary" @click="startPlan(item.planid)">
            <v-icon left small>mdi-play</v-icon>
            Start Plan
          </v-btn>
          <v-btn v-if="item.status === 'inProgress'"
          small color="warning" @click="stopPlan(item.planid)">
            <v-icon left small>mdi-stop</v-icon>
            Stop Plan
          </v-btn>
        </v-col>
        <v-col cols="6" v-if="machineDetails !== null" align="center">
          <v-btn
          small color="secondary"
          :disabled="item.status === 'notStarted'"
          v-if="productionTrigger === 'CHILDPART'"
          @click="$router.push({
            name: 'childPart',
            params: { id: item.planid }
          })">
            <v-icon left small>mdi-note</v-icon>
            Child Part
          </v-btn>
          <v-btn
          small color="secondary"
          :disabled="item.status === 'notStarted'"
          v-else
          @click="$router.push({
            name: 'productionChecklist',
            params: { id: item.planid }
          })">
            <v-icon left small>mdi-note</v-icon>
            CHECKLIST
          </v-btn>
          <v-btn
          class="ma-2 pl-3 white--text"
          color="accent"
          x-small
          fab
          :disabled="item.status === 'notStarted'"
          @click="$router.push({
            name: 'reworkAndStoppage',
            params: { id: item.planid }
          })">
            <v-icon left small>mdi-calendar-clock</v-icon>

          </v-btn>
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
      text: 'Plan ID',
      value: 'planid',
      sortable: true,
    }, {
      text: 'Asset Name',
      value: `${this.assetKey}`,
      sortable: true,
    }, {
      text: 'Model',
      value: 'model',
      sortable: true,
    }, {
      text: 'Customer',
      value: 'customer',
      sortable: true,
    }, {
      text: 'Part',
      value: 'partname',
      sortable: true,
    },
    {
      text: 'PLANNED QTY',
      value: 'plannedquantity',
      sortable: true,
      // align: 'right',
      // width: '5%',
    }, {
      text: 'Action',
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
    ...mapState('child-part-entry', ['loading', 'plans', 'machineDetails']),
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
    ...mapActions('child-part-entry', ['fetchPlans', 'startPlan', 'completePlan', 'fetchMachine']),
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
