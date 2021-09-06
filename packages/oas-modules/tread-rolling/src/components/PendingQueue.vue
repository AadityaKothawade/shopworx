<template>
  <v-data-table
    :items="pendingQueue"
    :headers="headers"
    item-key="_id"
    :loading="pendingLoading"
    disable-pagination
    hide-default-footer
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
          value: 'line',
          sortable: false,
        },
        {
          text: 'OVENS',
          value: 'oven',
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
          text: 'SPECIAL COMMETNS',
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
    ]),
  },
  methods: {
    ...mapActions('treadRolling', ['createPlan']),
    async createTreadPlan(item) {
      const payload = {
        curingPlan: item.planid,
        category: item.category,
        color: item.color,
        plannedquantity: item.plannedquantity,
        compoundcolor: item.compoundcolor,
        compoundtype: item.compoundtype,
        shoulderstriprequired: item.shoulderstriprequired || false,
        comments: item.comments || '',
        gtavgweight: item.gtavgweight,
        gtmaxweight: item.gtmaxweight,
        gtminweight: item.gtminweight,
        trweight: item.trweight,
        line: item.line,
        oven: item.oven,
        partname: item.partname,
        partnumber: item.partnumber,
        actualquantity: 0,
        scheduledstart: item.scheduledstart,
        scehduledend: item.scheduledstart + (item.stdcycletime * 1000),
        status: 'notStarted',
        machinename: item.treadmachine,
        assetid: 7,
      };
      const plan = await this.createPlan(payload);
      if (plan && plan.planid) {
        this.$router.push({
          name: 'inflation',
          params: { id: plan.planid },
        });
      }
    },
  },
};
</script>
