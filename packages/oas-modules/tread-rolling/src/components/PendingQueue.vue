<template>
  <v-data-table
    :items="pendingQueue"
    :headers="headers"
    item-key="_id"
    :loading="pendingLoading"
    disable-pagination
    hide-default-footer
    style="margin-bottom: 50px;"
  >
    <template #loading> Fetching plans... </template>
    <template #no-data> Nothing in the queue for today! </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn
        small
        color="secondary"
        @click="createTreadPlan(item)"
      >
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
import { mapState, mapActions } from 'vuex';

export default {
  name: 'PendingQueue',
  data() {
    return {
      headers: [
        {
          text: 'LINE',
          value: 'linename',
          sortable: false,
        },
        {
          text: 'OVENS',
          value: 'machinename',
          sortable: false,
        },
        {
          text: 'PLANNED TIRES',
          value: 'plannedquantity',
          sortable: false,
          align: 'right',
        },
        {
          text: 'PID DESCRIPTION',
          value: 'partname',
          sortable: false,
        },
        {
          text: 'COMPOUND TYPE',
          value: 'compoundtype',
          sortable: false,
        },
        {
          text: 'SPECIAL COMMENTS',
          value: 'comments',
          sortable: false,
        },
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
      ],
    };
  },
  computed: {
    ...mapState('treadRolling', [
      'pendingLoading',
      'pendingQueue',
      'selectedPlan',
    ]),
  },
  methods: {
    ...mapActions('treadRolling', ['createPlan']),
    async createTreadPlan(item) {
      const payload = {
        curingplan: item.planid,
        machinename: item.treadmachine,
        scheduledstart: item.scheduledstart,
        plannedQuantity: item.quantity,
        status: 'inProgress',
        assetid: 7,
      };
      const plan = await this.createPlan(payload);
      if (plan && plan.planid) {
        this.$router.push({
          name: 'inflation',
          params: { id: item.planid },
        });
      }
    },
  },
};
</script>
