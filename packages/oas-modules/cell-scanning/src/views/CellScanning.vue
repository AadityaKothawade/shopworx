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
      headers: [],
      cellScaningList: [],
      moduleWiseCellScaningList: [],
      cellCountPerModule: 0,
      moduleList: [],
      selectedItem: {},
      moduleBarcodeList: [],
    };
  },
  async created() {
    await this.fetchOcvModuleList();
    const moduleData = this.ocvModuleList;
    this.moduleList.push({
      index: 0,
      name: `Module ${moduleData[0].modulename}`,
      cellCount: moduleData[0].numberofcells,
      isFilled: false,
    });

    // TODO: This is hardcoded values, we need to change it based on API response.
    for (let i = 1; i <= 5; i += 1) {
    for (let numberOfBModule = 1; numberOfBModule <= 2; numberOfBModule += 1) {
      this.moduleList.push({
        index: numberOfBModule,
        name: `Module ${moduleData[1].modulename}${numberOfBModule}`,
        cellCount: moduleData[1].numberofcells,
        isFilled: false,
      });
    }
    [this.selectedItem] = this.moduleList;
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
    ...mapState('cellScanning', ['loading', 'latestBarcode', 'barcodedata', 'ocvModuleList']),
  },
  methods: {
    ...mapActions('cellScanning', ['fetchCellDetails', 'fetchCellSortingList', 'saveBarcodeData', 'saveAllCellBarcodeData',
      'fetchLatestBarcode', 'fetchOcvModuleList']),
    async saveModule() {
      await this.fetchLatestBarcode();
      await this.createBarcode();
      await this.saveCurrentRecords();
    },
    async saveCurrentRecords() {
      if (this.barcodedata) {
        const cellPayload = [];
        this.moduleList.forEach(async (module) => {
          const today = new Date();
          const dateTimestamp = today.getMilliseconds();
          let month = today.getMonth() + 1;
          month = month < 10 ? `0${month}` : month;
          const dateStr = `${today.getFullYear()}-${month}-${today.getDate()} `;
          const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
          const cells = this.moduleWiseCellScaningList[module.index];
          cells.forEach((cell) => {
            const item = {
              linename: cell.linename,
              stationname: 'Cell scanning',
              gear: cell.gear,
              cellbarcode: cell.cellBarcode,
              packbarcode: this.moduleBarcodeList[module.index].packbarcode,
              modulebarcode: this.moduleBarcodeList[module.index].modulebarcode,
              status: cell.judgementresult,
              datetime: dateStr + timeStr,
              timestamp: dateTimestamp,
              assetid: cell.assetid,
            };
            cellPayload.push(item);
          });
        });
        await this.saveAllCellBarcodeData(cellPayload);
      }
    },
    async createBarcode() {
      this.moduleBarcodeList = [];
      const latestModuleBarcode = this.latestBarcode?.modulebarcode;
      const latestPackBarcode = this.latestBarcode?.packbarcode;
      const barcodeIds = latestModuleBarcode ? latestModuleBarcode.split('-') : [0, 0];
      const barcodeIdStr = barcodeIds[1];
      let barcodeId = Number(barcodeIdStr);
      this.moduleList.forEach((module) => {
        const cellList = this.moduleWiseCellScaningList[module.index];
        const cellItem = cellList[0];
        barcodeId += 1;
        const barcodeItem = {
          linename: cellItem.linename,
          stationname: 'Cell Scanning',
          timestamp: new Date().getTime(),
          packbarcode: (Number(latestPackBarcode) + 1),
          modulebarcode: `Module-${barcodeId}`,
          assetid: cellItem.assetid || 10,
        };
        this.moduleBarcodeList.push(barcodeItem);
      });
      await this.saveBarcodeData({ payload: this.moduleBarcodeList });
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
      if (value !== '') {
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
        setTimeout(() => this.updateModuleFillStatus(), 100);
      }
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
