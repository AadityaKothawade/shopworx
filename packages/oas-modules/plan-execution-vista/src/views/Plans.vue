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
    if (this.assetKey === 'linename') {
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
        text: 'Variant',
        value: 'variant',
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
    } else {
      this.headers = [{
        text: 'Plan ID',
        value: 'planid',
        sortable: true,
      }, {
        text: 'Batch Number',
        value: 'batchnumber',
        sortable: true,
      }, {
        text: 'Supplier Name',
        value: 'suppliername',
        sortable: true,
      },
      {
        text: 'Bird Count',
        value: 'plannedquantity',
        sortable: true,
      },
      {
        text: 'Receiving Weight',
        value: 'receivingweight',
        sortable: true,
      }, {
        text: 'Action',
        value: 'actions',
        sortable: true,
      }];
    }
    this.fetchPlans({ key: this.assetKey, value: this.selectedAsset });
  },
  computed: {
    ...mapState('plan-execution-vista', ['loading', 'plans']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('plan-execution-vista', ['fetchPlans', 'startPlan', 'completePlan']),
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
