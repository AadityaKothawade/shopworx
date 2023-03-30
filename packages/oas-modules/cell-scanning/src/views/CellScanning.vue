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
              <v-btn class="mt-5 mb-5" @click="saveModule()"
              color="secondary" >Save</v-btn>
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
      moduleWiseCellScaningList: {},
      cellCountPerModule: 0,
      moduleList: [
        {
          index: 0, name: 'Module A', cellCount: 6, isFilled: false,
        },
        {
          index: 1, name: 'Module B1', cellCount: 4, isFilled: false,
        },
        {
          index: 2, name: 'Module B2', cellCount: 4, isFilled: false,
        },
        {
          index: 3, name: 'Module B3', cellCount: 4, isFilled: false,
        },
        {
          index: 4, name: 'Module B4', cellCount: 4, isFilled: false,
        },
        {
          index: 5, name: 'Module B5', cellCount: 4, isFilled: false,
        },
      ],
      selectedItem: {
        index: 0, name: 'Module A', cellCount: 6, isFilled: false,
      },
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
    this.cellCountPerModule = this.selectedItem.cellCount;
    this.cellScaningList = this.setCellScaningList();
  },
  computed: {
    ...mapState('cellScanning', ['loading', 'latestBarcode']),
  },
  methods: {
    ...mapActions('cellScanning', ['fetchCellDetails', 'fetchCellSortingList', 'saveBarcodeData', 'saveAllCellBarcodeData',
      'fetchLatestBarcode', 'saveBarcodeData', 'saveAllCellBarcodeData']),
    async saveModule() {
      await this.fetchLatestBarcode();
      const createdBarcode = await this.createBarcode();
      await this.saveCurrentRecords(createdBarcode);
    },
    async saveCurrentRecords(createdBarcode) {
      console.log(this.moduleWiseCellScaningList);
      this.moduleList.forEach(async (module) => {
        const today = new Date();
        const dateTimestamp = today.getMilliseconds();
        let month = today.getMonth() + 1;
        month = month < 10 ? `0${month}` : month;
        const dateStr = `${today.getFullYear()}-${month}-${today.getDate()} `;
        const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
        const cellPayload = [];
        const cells = this.moduleWiseCellScaningList[module.index];
        cells.forEach((cell) => {
          const barcode = createdBarcode[module.index];
          const item = {
            linename: cell.linename,
            stationname: 'Cell scanning',
            gear: cell.gear,
            cellbarcode: cell.cellBarcode,
            packbarcode: barcode.packbarcode,
            modulebarcode: barcode.modulebarcode,
            status: cell.status,
            datetime: dateStr + timeStr,
            timestamp: dateTimestamp,
            assetid: cell.assetid,
          };
          cellPayload.push(item);
        });
        console.log(cellPayload);
        await this.saveAllCellBarcodeData({ payload: cellPayload });
      });
    },
    async createBarcode() {
      const moduleNo = this.latestBarcode?.packbarcode;
      let packbarcodeId = this.latestBarcode?.packbarcode;
      packbarcodeId = packbarcodeId ? packbarcodeId + 1 : 1;
      const barcodeIds = moduleNo ? moduleNo.split('-') : [0, 0];
      const barcodeIdStr = barcodeIds[1];
      let barcodeId = Number(barcodeIdStr);
      barcodeId += 1;
      const barcodeList = [];
      this.moduleList.forEach((module) => {
        const cellList = this.moduleWiseCellScaningList[module.index];
        const cellItem = cellList[0];
        const barcodeItem = {
          linename: cellItem.linename,
          stationname: 'Cell Scanning',
          timestamp: new Date().getTime(),
          packbarcode: packbarcodeId,
          modulebarcode: `Module-${barcodeId}`,
          assetid: cellItem.assetid || 10,
        };
        barcodeList.push(barcodeItem);
      });
      console.log(barcodeList);
      return this.saveBarcodeData({ payload: barcodeList });
    },
    setCellScaningList() {
      const cellList = [];
      for (let i = 0; i < this.cellCountPerModule; i += 1) {
        cellList.push({
          cellBarcode: '',
          gear: '',
          index: i,
          gearId: `gear_${i}`,
          isValidGear: true,
        });
      }
      return cellList;
    },
    handleStationClick(item) {
      this.cellScaningList = [];
      this.selectedItem = item;
      this.cellCountPerModule = this.selectedItem.cellCount;
      const cellList = this.moduleWiseCellScaningList[item.index];
      if (cellList) {
        this.cellScaningList = cellList;
      } else {
        this.cellScaningList = this.setCellScaningList();
      }
    },
    async handleCellScanning(value, index) {
      const records = await this.fetchCellDetails({ cellBarcode: value, index });
      const record = records[0];
      const cellScaningListCopy = this.getCellScanningCopyList(
        index,
        this.cellScaningList.slice(),
        record ? record.gear : null,
      );
      if (records && records.length) {
        cellScaningListCopy[index] = {
          _id: record._id,
          cellBarcode: record.cellbarcode,
          gear: record.gear,
          gearId: `gear_${index}`,
          index,
          isValidGear: this.validateGear(index,
            cellScaningListCopy,
            record.gear,
            record.judgementresult),
          judgementresult: record.judgementresult,
          linename: record.linename,
          assetid: record.assetid,
        };
      } else {
        cellScaningListCopy[index] = {
          _id: `1no_id_${index}`,
          cellBarcode: value,
          gear: '-',
          index,
          gearId: `gear_${index}`,
          isValidGear: false,
        };
      }
      this.cellScaningList = cellScaningListCopy.slice();
      this.moduleWiseCellScaningList[this.selectedItem.index] = this.cellScaningList;
      this.updateModuleFillStatus();
    },
    updateModuleFillStatus() {
      const filterList = this.cellScaningList.filter((cellScan) => cellScan.cellBarcode === '');
      if (filterList.length === 0) {
        const currentIndex = this.selectedItem.index;
        this.moduleList.forEach((element) => {
          element.isFilled = (currentIndex === element.index ? true : element.isFilled);
        });
        const remainingList = this.moduleList.filter((module) => module.isFilled === false);
        if (remainingList.length > 0) {
          this.handleStationClick(remainingList[0]);
        }
      }
    },
    getCellScanningCopyList(index, cellScaningList, gear) {
      if (index !== 0) {
        return cellScaningList;
      }
      cellScaningList.forEach((element) => {
        element.isValidGear = (gear === element.gear && element.judgementresult === 'OK');
      });
      return cellScaningList;
    },
    validateGear(index, cellScaningList, gear, judgementresult) {
      if (index === 0) return true;
      if (judgementresult === 'NOTOK') return false;
      if (!cellScaningList[0]) return false;
      return cellScaningList[0].gear === gear;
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
