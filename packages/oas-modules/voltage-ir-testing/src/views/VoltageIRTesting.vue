<template>
    <v-card>
      <v-card-title></v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width"
                outlined dense value="123456789-987654321-2345678" disabled>
                </v-text-field>
                <span class="text-wrap"><strong>{{ $t('batteryPack') }}</strong></span>
                <pre><strong>123456789-987654321-2345678</strong></pre>
                <span class="text-wrap"><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger LR</strong></pre>
              </v-col>
            </v-row>
          <v-row>
            <v-img max-height="150" max-width="250"
  src="./../../public/sop_diagram.png"
></v-img>
          </v-row>
          </v-col>
          <v-col cols="8">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <CellScanningTable :selectedModule="selectedItem"></CellScanningTable>
              <v-divider></v-divider>
            </v-row>
            <v-row>
              <v-btn class="mt-5 mb-5" color="secondary">Save</v-btn>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
</template>
<script>
import {
  mapState,
  mapActions,
} from 'vuex';

import MenuButton from './MenuButton.vue';
import CellScanningTable from './VoltageIRTestingTable.vue';

export default {
  name: 'ocvCellShorting',
  components: {
    MenuButton,
    CellScanningTable,
  },
  data() {
    return {
      productCode: null,
      headers: [
      ],
      cellProductionList: [],
      moduleList: ['Moudule A', 'Moudule B1', 'Moudule B2', 'Moudule B3', 'Moudule B4', 'Moudule B5'],
      selectedItem: 'Moudule A',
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
    ...mapState('ocvCellShorting', ['loading', 'cellSortingList']),
  },
  methods: {
    ...mapActions('ocvCellShorting', ['fetchCellSortingList']),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    handleStationClick(item) {
      this.selectedItem = item;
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

.v-text-width {
  max-width: 250px;
}
</style>
