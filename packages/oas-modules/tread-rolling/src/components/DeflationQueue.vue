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
    :items="deflationQueue"
    :headers="headers"
    :search="search"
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
    <template #item.remainingtime="{ item }">
      <v-chip label :color="getRowColor(item)">
        {{ item.remainingtime }}
      </v-chip>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.requestedtime="{ item }">
      {{ getFormattedDate(item.requestedtime) }}
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn
        small
        color="secondary"
        @click="
          $router.push({
            name: 'deflation',
            params: { id: item.curingplan, serialno: item.metalstrip },
          })
        "
      >
        <v-icon left small>mdi-open-in-new</v-icon>
        Open
      </v-btn>
    </template>
  </v-data-table>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';
import { formatDate } from '@shopworx/services/util/date.service';

export default {
  name: 'DeflationQueue',
  data() {
    return {
      search: '',
      headers: [
        {
          text: '',
          value: 'actions',
          sortable: false,
        },
        {
          text: 'OVENS',
          value: 'machinename',
          sortable: false,
        },
        {
          text: 'TIRE SNO',
          value: 'metalstrip',
          sortable: false,
        },
        {
          text: 'PID DESCRIPTION',
          value: 'partname',
          sortable: false,
        },
        {
          text: 'REQUESTED TIME',
          value: 'requestedtime',
          sortable: false,
        },
        {
          text: 'CYCLE TIME',
          value: 'cycletime',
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
          text: 'PID',
          value: 'partnumber',
          sortable: false,
        },
        {
          text: 'COMPOUND TYPE',
          value: 'compoundtype',
          sortable: false,
        },
        {
          text: 'LINE',
          value: 'linename',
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
  methods: {
    getFormattedDate(datetime) {
      if (datetime) {
        return formatDate(
          new Date(datetime),
          'HH:mm:ss',
        );
      }
      return '-';
    },
    getRowColor(plan) {
      const { remainingtime } = plan;
      if (remainingtime < 10) {
        return 'error';
      }
      if (remainingtime >= 10 && remainingtime < 20) {
        return 'warning';
      }
      return 'success';
    },
  },
};
</script>
