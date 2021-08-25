<template>
  <v-data-table
    :items="deflationQueue"
    :headers="headers"
    item-key="_id"
    :loading="deflationLoading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 450px)"
  >
    <template #loading> Fetching plans... </template>
    <template #no-data> Nothing in the queue for today! </template>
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
      <v-btn
        small
        color="secondary"
        @click="
          $router.push({
            name: 'deflation',
            params: { id: item.planid },
          })
        "
      >
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'DeflationQueue',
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
          value: 'machinenumber',
          sortable: false,
        },
        {
          text: 'PID',
          value: 'partnumber',
          sortable: false,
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
          text: 'REQUESTED TIME',
          value: 'createdTimestamp',
          sortable: false,
        },
        {
          text: 'CYCLE TIME',
          value: 'stdcycletime',
          sortable: false,
          align: 'right',
        },
        {
          text: 'REMAINING TIME',
          value: 'remainingtime',
          sortable: false,
          align: 'right',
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
      'deflationLoading',
      'deflationQueue',
    ]),
  },
};
</script>
