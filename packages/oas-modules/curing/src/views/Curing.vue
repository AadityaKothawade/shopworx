<template>
  <v-data-table
    :items="curingPlans"
    :headers="headers"
    item-key="_id"
    :loading="loading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 112px)"
  >
    <template #loading>
      Fetching Curing plans...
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
              No Curing plans available for today!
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
          name: 'curingDetails',
          params: { id: item.planid }
        })">
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
import { mapState, mapActions } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'Curing',
  data() {
    return {
      headers: [{
        text: 'OVENS',
        value: 'machinename',
        sortable: false,
      }, {
        text: 'TIRE SR. NO',
        value: 'lastmetalstrip',
        sortable: false,
      }, {
        text: 'PLANNED QTY',
        value: 'plannedquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'REMAINING QTY',
        value: 'remainingquantity',
        sortable: false,
        align: 'right',
        width: '5%',
      }, {
        text: 'CURING START TIME',
        value: 'actualstart',
        sortable: false,
      }, {
        text: 'CURING TIME',
        value: 'curingtime',
        sortable: false,
      }, {
        text: 'REMAINING CURING TIME',
        value: 'curingremainingtime',
        sortable: false,
        align: 'right',
      }, {
        text: 'HANDLING TIME',
        value: 'handlingtime',
        sortable: false,
      }, {
        text: 'REMAINING HANDLING TIME',
        value: 'hamdlingremainingtime',
        sortable: false,
        align: 'right',
      }, {
        text: 'GT READY',
        value: 'isgtready',
        sortable: false,
      }, {
        text: 'COMMENTS',
        value: 'comments',
        sortable: false,
      }, {
        text: '',
        value: 'actions',
        sortable: false,
      }],
    };
  },
  async created() {
    await this.getBusinessTime();
    this.fetchCuringPlans();
  },
  computed: {
    ...mapState('curing', [
      'loading',
      'curingPlans',
    ]),
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('curing', ['fetchCuringPlans']),
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'MMM d, HH:mm',
        );
      }
      return '-';
    },
  },
};
</script>
