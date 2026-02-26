<template>
  <v-card
    flat
    dark
    outlined
    rounded="lg"
    height="100%"
    color="#283B52"
    class="flex text-uppercase d-flex flex-column"
  >
    <v-card-title
        :style="`padding: calc(${scale} * 1rem)`"
        class="font-weight-bold" style="background: #295692; line-height: normal;"
      >
        <v-row>
          <v-col cols="2">
            <div :style="`font-size: calc(${scale} * 1rem);`">
             Shift: {{ currentShift }}
            </div>
          </v-col>
          <v-spacer></v-spacer>
          <v-col cols="5">
            <div :style="`font-size: calc(${scale} * 1rem); text-align: right;`">
              Supervisor: {{ selectedOperator }}
            </div>
            </v-col>
        </v-row>
      </v-card-title>
    <v-card-text
      :style="`padding: calc(${scale} * 0.4rem) calc(${scale} * 0.4rem); line-height: normal;`"
    >
      <v-data-table
        :headers="headers"
        :items="productionDetails"
        hide-default-footer
        class="elevation-1 tableColor"
        width="100%"
      ></v-data-table>
    </v-card-text>
  </v-card>
</template>

<script>
import { mapState } from 'vuex';

export default {
  name: 'ProductionDetails',
  props: {
    scale: {
      type: Number,
      default: 1,
    },
  },
  data() {
    return {
      headers: [
        {
          text: 'Hour',
          value: 'displayhour',
          sortable: false,
        },
        {
          text: 'Plan Id',
          value: 'planid',
          sortable: false,
        },
        {
          text: 'Model',
          value: 'model',
          sortable: false,
        },
        {
          text: 'Part',
          value: 'partname',
          sortable: false,
        },
        {
          text: 'Target',
          align: 'center',
          value: 'target',
          sortable: false,
        },
        {
          text: 'Actual',
          align: 'center',
          value: 'actual',
          sortable: false,
        },
        {
          text: 'Prod. Eff %',
          align: 'center',
          value: 'targetper',
          sortable: false,
        },
      ],
    };
  },
  computed: {
    ...mapState('assemblyHourlyDashboard', [
      'productionDetails',
      'currentShift',
      'selectedOperator',
    ]),
  },
  watch: {},
  mounted() {},
  methods: {},
};
</script>
<style lang="scss" scoped>
.theme--dark.v-data-table {
  background-color: #283B52;
  font-size: 1rem;
};
::v-deep .v-data-table-header {
  background-color: #354493;
}
.v-data-table::v-deep th {
  font-size: 20px !important;
}
.v-data-table::v-deep td {
  font-size: 18px !important;
}

.w-full {
  width: 100%;
}
.h-full {
  height: 100%;
}
</style>
