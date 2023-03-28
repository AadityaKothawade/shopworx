<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
        <v-card-text>
          <v-row>
            <v-col cols="2">
              <v-row>
                <v-col cols="12">
                  <strong>{{ $t('eolTesting') }}</strong>
                </v-col>
                <v-col cols="12">
                  <pre><strong>{{ $t('batteryPack') }}</strong></pre>
                  <pre><strong>12345-65214-8563</strong></pre>
                  <span><strong>{{ $t('type') }}</strong></span>
                  <pre><strong>Challenger IV</strong></pre>
                </v-col>
              </v-row>
            </v-col>
            <v-col cols="10">
              <v-row>
            <v-tabs
              v-model="tab"    background-color="primary"   dark  >
        <v-tab v-for="n in 4" :key="n">Tab {{ n }}
              </v-tab>
            </v-tabs>
                </v-row>
                  <v-tabs-items v-model="tab" class="mt-4 pt-0">
          <v-tab-item
          v-for="n in 4" :key="n">
          <v-row  >
          <v-card-text>
                  <EOLTestResult label='CAN Test 1' indexRef='1_input'
                  testResultMessage='CAN Test 1 Failed' testResult="false" ></EOLTestResult>
                  <EOLTestResult label='CAN Test 2' indexRef='2_input'
                  testResultMessage='CAN Test 2 Passed'
                  testResult="true" ></EOLTestResult>
                  <EOLTestResult label='RePower Test' indexRef='3_input'
                  testResultMessage='RePower Test passed'
                  testResult="true" isDetailed="false"></EOLTestResult>
                </v-card-text>
              </v-row>
        </v-tab-item>
      </v-tabs-items>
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
} from 'vuex';

import EOLTestResult from './EOLTestResult.vue';

export default {
  name: 'eol-testing',
  components: {
    EOLTestResult,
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
      tabs: ['Tab A', 'Tab B2', 'Tab C3'],
      selectedItem: 'Moudule A',
      tab: null,
    };
  },
  async created() {
    await this.fetchCellSortingList();
    this.headers = [{
      text: 'Date',
      value: 'date',
      sortable: true,
    }, {
      text: 'Line Name',
      value: 'linename',
      sortable: true,
    }, {
      text: 'Station Name',
      value: 'stationname',
      sortable: true,
    }, {
      text: 'Cell Barcode',
      value: 'cellbarcode',
      sortable: true,
    }, {
      text: 'Gear',
      value: 'gear',
      sortable: true,
    }, {
      text: 'Judgement Result',
      value: 'judgementresult',
      sortable: true,
    }, {
      text: 'Positive & Negative Voltage',
      value: 'positiveandnegativevoltage',
      sortable: true,
    }];
    this.cellProductionList = this.cellSortingList;
  },
  computed: {
    ...mapState('ocvCellSorting', ['loading', 'cellSortingList']),
  },
  methods: {
    ...mapActions('ocvCellSorting', ['fetchCellSortingList']),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
  },
};
</script>
