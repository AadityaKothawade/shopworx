<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="4">
            <v-row>
              <v-col cols="12">
                <v-menu ref="startDateMenu" v-model="startDateMenu" :close-on-content-click="false"
                  :return-value.sync="startDate" transition="scale-transition"
                  offset-y min-width="auto">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="startDate" label="Start Date"
                    prepend-icon="mdi-calendar" readonly
                      v-bind="attrs" v-on="on"></v-text-field>
                  </template>
                  <v-date-picker v-model="startDate" no-title scrollable>
                    <v-spacer></v-spacer>
                    <v-btn text color="primary" @click="menu = false">
                      Cancel
                    </v-btn>
                    <v-btn text color="primary" @click="$refs.menu.save(startDate)">
                      OK
                    </v-btn>
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-menu ref="endDateMenu" v-model="endDateMenu" :close-on-content-click="false"
                :return-value.sync="endDate"
                  transition="scale-transition" offset-y min-width="auto">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="endDate" label="End Date"
                    prepend-icon="mdi-calendar" readonly
                    v-bind="attrs" v-on="on"></v-text-field>
                  </template>
                  <v-date-picker v-model="endDate" no-title scrollable>
                    <v-spacer></v-spacer>
                    <v-btn text color="primary" @click="menu = false">
                      Cancel
                    </v-btn>
                    <v-btn text color="primary" @click="$refs.menu.save(endDate)">
                      OK
                    </v-btn>
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12">
                <v-btn block
                  class="text-none"
                  color="success"
                  @click="reset"
                >
                  {{$t('applyFilter')}}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="8">
          <v-card-text>
        <v-data-table
          :items="cellProductionList"
          :headers="headers"
          disable-pagination
          hide-default-footer
          fixed-header
        >
          <!-- eslint-disable-next-line -->
          <template #item.actions="{ item, index }">
            <v-btn
              small
              color="secondary"
              @click="deleteRow(index)"
            >
              <v-icon left small>mdi-cancel</v-icon>
              {{ $t('remove') }}
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
  mapGetters,
} from 'vuex';

export default {
  name: 'Checklist',
  components: {
  },
  data() {
    return {
      productCode: null,
      endDate: (new Date(Date.now() - (new Date())
        .getTimezoneOffset() * 60000))
        .toISOString().substr(0, 10),
      startDate: (new Date(Date.now() - (new Date())
        .getTimezoneOffset() * 60000))
        .toISOString().substr(0, 10),
      startDateMenu: false,
      endDateMenu: false,
      headers: [
      ],
      cellProductionList: [],
    };
  },
  async created() {
    await this.fetchChecklist();
    this.headers = [{
      text: 'Date',
      value: 'date',
      sortable: true,
    }, {
      text: 'Work order number',
      value: 'workOrderNumebr',
      sortable: true,
    }, {
      text: 'Type',
      value: 'type',
      sortable: true,
    }, {
      text: 'Quantity',
      value: 'quantity',
      sortable: true,
    }, {
      text: 'Produce',
      value: 'produce',
      sortable: true,
    },
    {
      text: 'Status',
      value: 'status',
      sortable: true,
      // align: 'right',
      // width: '5%',
    }];
    this.cellProductionList = [
      {
        date: '2023-03-01',
        workOrderNumebr: '126586245',
        type: 'Chalanger',
        quantity: 2,
        produce: 63,
        status: 'Complete',
      },
      {
        date: '2023-03-02',
        workOrderNumebr: '126588546',
        type: 'Limber',
        quantity: 6,
        produce: 63,
        status: 'Complete',
      },
      {
        date: '2023-03-03',
        workOrderNumebr: '124855471',
        type: 'spare',
        quantity: 9,
        produce: 63,
        status: 'In Progress',
      },
    ];
  },
  computed: {
    ...mapState('checklist', ['loading', 'checklistType', 'selectedChecklist', 'productDetails']),
    ...mapGetters('checklist', ['checklistToFill']),
    selectedType: {
      get() {
        return this.selectedChecklist;
      },
      set(val) {
        this.setProductDetails(null);
        this.setSelectedChecklist(val);
      },
    },
    notFoundIllustration() {
      return this.$vuetify.theme.dark
        ? 'not-found-dark'
        : 'not-found-light';
    },
  },
  methods: {
    ...mapActions('checklist', ['fetchChecklist', 'fetchProduct', 'saveData']),
    ...mapMutations('checklist', [
      'setSelectedChecklist',
      'setProductDetails',
      'setSavedChecklist',
    ]),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
  },
};
</script>

<style scoped>
.checklistHeader {
  background: green;
  color: #fff;
  width: 100%;
  font-weight: bold;
}

.inputClass {
  height: 45px;
  margin: 0px;
}
</style>
