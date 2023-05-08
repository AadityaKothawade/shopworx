<template>
  <v-card>
    <v-card-title>
      <v-text-field
        v-model="search"
        append-icon="mdi-magnify"
        label="Search"
        single-line
        hide-details
      ></v-text-field>
    </v-card-title>
  <v-data-table
    :items="carcassPlans"
    :headers="headers"
    :search="search"
    item-key="_id"
    :loading="loading"
    disable-pagination
    hide-default-footer
    fixed-header
    v-model="selected"
    show-select
    :item-class= "row_classes"
    height="calc(100vh - 112px)"
  >
    <!-- eslint-disable-next-line -->
    <template #loading>
      Fetching Carcass plans...
    </template>
    <!-- eslint-disable-next-line -->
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
              No Carcass plans available for today!
            </span>
          </v-col>
        </v-row>
      </v-container>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actualstart="{ item }">
      {{ getFormattedDate(item.actualstart) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actualend="{ item }">
      {{ getFormattedDate(item.actualend) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.scheduledstart="{ item }">
      {{ getFormattedDate(item.scheduledstart) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.scheduledend="{ item }">
      {{ getFormattedDate(item.scheduledend) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn small color="secondary" @click="$router.push({
          name: 'tirebuildingDetails',
          params: { id: item.planid }
        })">
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
  </v-card>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'TireBuilding',
  data() {
    return {
      search: '',
      selected: [],
      headers: [{
        text: 'BUILDING MACHINE',
        value: 'machinename',
        sortable: false,
      }, {
        text: 'CARCASS CODE',
        value: 'partnumber',
        sortable: false,
      }, {
        text: 'CARCASS DESCRIPTION',
        value: 'partname',
        sortable: false,
        width: '25%',
      }, {
        text: 'PLANNED QTY',
        value: 'plannedquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'ACTUAL QTY',
        value: 'actualquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'ACTUAL START TIME',
        value: 'actualstart',
        sortable: false,
      }, {
        text: 'ACTUAL END TIME',
        value: 'actualend',
        sortable: false,
      }, {
        text: 'SCHEDULE START',
        value: 'scheduledstart',
        sortable: false,
      }, {
        text: 'SCHEDULE END',
        value: 'scheduledend',
        sortable: false,
      }, {
        text: '',
        value: 'actions',
        sortable: false,
      }],
    };
  },
  async created() {
    await this.fetchShifts();
    await this.getBusinessTime();
    this.fetchCarcassPlans();
    if (!this.startUp) {
      this.startUp = true;
      this.refreshPlan();
    }
  },
  beforeDestroy() {
    clearTimeout(this.timeoutInterval);
  },
  computed: {
    ...mapState('tireBuilding', [
      'loading',
      'carcassPlans',
    ]),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('tireBuilding', ['fetchCarcassPlans', 'fetchShifts']),
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'MMM d, HH:mm',
        );
      }
      return '-';
    },
    async refreshPlan() {
      await this.fetchCarcassPlans();
      clearTimeout(this.timeoutInterval);
      this.timeoutInterval = setTimeout(() => {
        this.refreshPlan();
      }, 30 * 1000);
    },
    row_classes(item) {
      if (item.background) {
        return 'grey lighten-2';
      }
      return 'white';
    },
  },
};
</script>
