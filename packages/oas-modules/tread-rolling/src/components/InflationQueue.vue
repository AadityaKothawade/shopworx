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
    :items="inflationQueue"
    :headers="headers"
    :search="search"
    item-key="_id"
    :loading="inflationLoading"
    disable-pagination
    hide-default-footer
    fixed-header
    height="calc(100vh - 132px)"
  >
    <template #loading> Fetching plans... </template>
    <template #no-data> Nothing in the queue for today! </template>
    <!-- eslint-disable-next-line -->
    <template #item.compoundtype="{ item }">
      <v-chip label :color="item.compoundcolor">
        {{ item.compoundtype }}
      </v-chip>
    </template>
    <!-- eslint-disable-next-line -->
    <template #item.actions="{ item }">
      <v-btn
        small
        color="secondary"
        @click="
          $router.push({
            name: 'inflation',
            params: { id: item.curingplan },
          })
        "
        :disabled="item.remainingtime < time"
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

export default {
  name: 'InflationQueue',
  data() {
    return {
      search: '',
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
          text: 'REMAINING TIRES',
          value: 'remainingquantity',
          sortable: false,
          align: 'right',
        },
        {
          text: 'TIRE DESCRIPTION',
          value: 'partname',
          sortable: false,
        },
        {
          text: 'CURING REMAINING TIME',
          value: 'remainingtime',
          sortable: false,
          align: 'right',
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
      'inflationLoading',
      'inflationQueue',
      'time',
    ]),
  },
};
</script>
