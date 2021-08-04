<template>
  <v-data-table
    :items="carcassPlans"
    :headers="headers"
    item-key="_id"
    :loading="loading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 128px)"
  >
    <template #loading>
      Fetching Carcass plans...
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
    <template #item.actions="{ item }">
      <v-btn small color="secondary" @click="$router.push({
          name: 'tirebuildingdetails',
          params: { id: item.planid }
        })">
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'TireBuilding',
  data() {
    return {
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
        text: 'PLAN START TIME',
        value: 'actualstarttime',
        sortable: false,
      }, {
        text: 'PLAN END TIME',
        value: 'actualendtime',
        sortable: false,
      }, {
        text: '',
        value: 'actions',
        sortable: false,
      }],
      items: [{
        _id: 1,
        planid: '100-212',
        machinename: 'MBD-001',
        partnumber: 'CA.01.X',
        partname: '10-16.5 / 12 PR HASKZ HERCULES',
        plannedquantity: 10,
        actualquantity: 6,
        actualstart: 1628064136937,
      }, {
        _id: 2,
        planid: '100-213',
        machinename: 'MBD-001',
        partnumber: 'CA.01.X',
        partname: '10-16.5 / 12 PR HASKZ HERCULES',
        plannedquantity: 10,
        actualquantity: 6,
        actualstart: 1628064136937,
      }],
    };
  },
  async created() {
    await this.getBusinessTime();
    this.fetchCarcassPlans();
  },
  computed: {
    ...mapState('tireBuilding', [
      'loading',
      'error',
      'carcassPlans',
    ]),
    ...mapGetters('helper', ['locale']),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('tireBuilding', ['fetchCarcassPlans']),
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'MMM d, HH:mm',
          { locale: this.locale },
        );
      }
      return '-';
    },
  },
};
</script>
