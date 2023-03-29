<template>
    <v-card>
      <v-card-title></v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="2">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger IR</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="10">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <CellScanningTable :selectedModule="selectedItem" :cellScaningList="cellScaningList"
              :onValueChange="handleCellScanning">
              </CellScanningTable>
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

// import socketioclient from 'socket.io-client';
import MenuButton from './MenuButton.vue';
import CellScanningTable from './CellScanningTable.vue';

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
      cellScaningList: [],
      cellCountPerModule: 25,
      moduleList: ['Moudule A', 'Moudule B1', 'Moudule B2', 'Moudule B3', 'Moudule B4', 'Moudule B5'],
      selectedItem: 'Moudule A',
    };
  },
  async created() {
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
    this.cellScaningList = this.setCellScaningList();
  },
  computed: {
    ...mapState('cellScanning', ['loading', 'cellSortingList']),
  },
  methods: {
    ...mapActions('cellScanning', ['fetchCellSortingList', 'saveBarcodeData', 
    'saveAllCellBarcodeData']),
    reset() {
      this.productCode = null;
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    setCellScaningList() {
      const cellList = [];
      for (let i = 0; i < this.cellCountPerModule; i += 1) {
        cellList.push({ cellBarcode: '', gear: '', index: i });
      }
      return cellList;
    },
    handleStationClick(item) {
      this.selectedItem = item;
    },
    handleCellScanning(value, index) {
      this.fetchCellDetails({ cellBarcode: value, index });
    },
    handleSocketData() {
      console.log('handleSocketData');
      this.fetchCellDetails();
      // this.socket = socketioclient.connect('http://');
      // this.socket.on('connect', () => {
      //   console.log('connect');
      // });
      // this.socket.on('update_modules', (data) => {
      //   console.log('data: ', data);
      // });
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
