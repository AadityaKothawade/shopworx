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
      {{$t('fetchingPlans')}}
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
              {{$t('noPlansAvailable')}}
            </span>
          </v-col>
        </v-row>
      </v-container>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn
        small
        fab
        color="primary"
        :to="{
          name: 'delayEntry',
          params: { id: item.planid}
        }"
      >
      <v-icon>mdi-timetable</v-icon>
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
      saving: false,
    };
  },
  async created() {
    this.headers = [{
      text: this.$t('planId'),
      value: 'planid',
      sortable: true,
    }, {
      text: this.$t('assetName'),
      value: `${this.assetKey}`,
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('partName'),
      value: 'partname',
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('model'),
      value: 'model',
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('customer'),
      value: 'customer',
      sortable: true,
      width: '15%',
    }, {
      text: this.$t('dispatchLocation'),
      value: 'dispatchlocation',
      sortable: true,
      width: '10%',
    }, {
      text: this.$t('planquantity'),
      value: 'plannedquantity',
      sortable: true,
    }, {
      text: this.$t('Action'),
      value: 'actions',
      sortable: true,
    }];
    await this.fetchMachine();
    await this.fetchPlans({ key: this.assetKey, value: this.selectedAsset });
  },
  computed: {
    ...mapState('delay-observation', ['loading', 'plans', 'machineDetails']),
    ...mapState('helper', ['selectedAsset', 'assetKey']),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('delay-observation', ['fetchPlans', 'fetchMachine']),
  },
};
</script>
