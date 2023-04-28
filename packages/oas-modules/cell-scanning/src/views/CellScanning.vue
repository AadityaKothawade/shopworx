<template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.linename }}</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row class="ml-4 mr-4 mt-4">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row class="ml-4 mr-4 mt-8">
              <CellScanningTable v-if="cellScaningList.length !== 0"
              :selectedModule="selectedItem" :cellScaningList="cellScaningList"
              :onValueChange="handleCellScanning">
              </CellScanningTable>
            </v-row>
            <v-row>
              <v-divider></v-divider>
            </v-row>
            <v-row class="ml-2 mt-5 mb-0 mr-2">
              <v-btn @click="saveModule()"
              color="secondary" >{{ $t('save') }}</v-btn>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
    <Dialog v-else
      :title="$t('alert')"
      :message="$t('inProgrssPlanningErrorMessage')"
      :btnText="$t('okay')"
      :dialog="dialog"></Dialog>
  </template>
<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

import MenuButton from './MenuButton.vue';
import CellScanningTable from './CellScanningTable.vue';
import Constants from '../constant/ConstantString';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'ocvCellShorting',
  components: {
    MenuButton,
    CellScanningTable,
    Dialog,
  },
  data() {
    return {
      cellScaningList: [],
      moduleWiseCellScaningList: [],
      cellCountPerModule: 0,
      moduleList: [],
      selectedItem: {},
      moduleBarcodeList: [],
      plan: {},
      dialog: false,
    };
  },
  async created() {
    this.reset();
  },
  computed: {
    ...mapState('cellScanning', ['loading', 'latestBarcode', 'barcodedata',
      'planning', 'modulecellmaster']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('cellScanning', ['fetchCellDetails', 'saveBarcodeData', 'saveAllCellBarcodeData',
      'fetchLatestBarcode', 'fetchOcvModuleList', 'fetchInProgressPlanList', 'fetchModulecellmaster']),
    async saveModule() {
      await this.fetchLatestBarcode();
      await this.createBarcode();
      await this.saveCurrentRecords();
    },
    async reset() {
      this.cellScaningList = [];
      this.moduleWiseCellScaningList = [];
      this.cellCountPerModule = 0;
      this.moduleList = [];
      this.selectedItem = {};
      this.moduleBarcodeList = [];
      this.stationname = localStorage.getItem('selectedSubAsset');
      this.linename = localStorage.getItem('linename');
      const response = await this.fetchInProgressPlanList({
        stationname: this.stationname, linename: this.linename,
      });
      if (response) {
        this.plan = this.planning;
        await this.fetchModulecellmaster({
          linename: this.plan.linename,
          customer: this.plan.customer,
          variant: this.plan.variant,
        });
        this.modulecellmaster.forEach((value, index) => {
          this.moduleList.push({
            ...{
              isFilled: false,
              index,
            },
            ...value,
          });
        });
        [this.selectedItem] = this.moduleList;
        this.cellCountPerModule = this.selectedItem?.numberofcells;
        this.cellScaningList = this.setCellScaningList();
      } else {
        this.dialog = true;
      }
    },
    async saveCurrentRecords() {
      if (this.barcodedata) {
        const cellPayload = [];
        this.moduleList.forEach(async (module) => {
          const today = new Date();
          const dateTimestamp = today.getTime();
          let month = today.getMonth() + 1;
          month = month < 10 ? `0${month}` : month;
          let date = today.getDate();
          date = date < 10 ? `0${date}` : date;
          const dateStr = `${today.getFullYear()}-${month}-${date} `;
          const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
          const cells = this.moduleWiseCellScaningList[module.index];
          cells.forEach((cell) => {
            const item = {
              planid: this.plan.planid,
              lineplanid: this.plan.lineplanid,
              customer: this.plan.customer,
              model: this.plan.model,
              variant: this.plan.variant,
              stationname: this.plan.stationname,
              assetid: this.plan.assetid,
              linename: this.plan.linename,
              gear: cell.gear,
              cellbarcode: cell.cellBarcode,
              packbarcode: this.moduleBarcodeList[module.index].packbarcode,
              modulebarcode: this.moduleBarcodeList[module.index].modulebarcode,
              status: cell.judgementresult,
              datetime: dateStr + timeStr,
              timestamp: dateTimestamp,
              modulename: module.modulename,
            };
            cellPayload.push(item);
          });
        });
        const response = await this.saveAllCellBarcodeData(cellPayload);
        if (response) {
          this.reset();
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully data update',
          });
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: response.error,
          });
        }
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
          stationname: Constants.CELL_SCANNING,
          timestamp: new Date().getTime(),
          packbarcode: (Number(latestPackBarcode) + 1),
          modulebarcode: `${Constants.MODULE}-${barcodeId}`,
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
          gearId: `${Constants.GEAR}_${i}`,
          isValidGear: true,
        });
      }
      return cellList;
    },
    handleStationClick(item) {
      this.cellScaningList = [];
      this.selectedItem = item;
      this.cellCountPerModule = this.selectedItem.numberofcells;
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
            gearId: `${Constants.GEAR}_${index}`,
            index,
            isValidGear: this.validateGear(index,
              cellScaningListCopy,
              record.gear,
              record.judgementresult),
            judgementresult: record.judgementresult,
            linename: record.linename,
            assetid: record.assetid,
            isValidBatch: this.validateBatchNo(index,
              cellScaningListCopy,
              record.cellbarcode),
          };
        } else {
          cellScaningListCopy[index] = {
            _id: `no_id_${index}`,
            cellBarcode: value,
            gear: '-',
            index,
            gearId: `${Constants.GEAR}_${index}`,
            isValidGear: false,
            isValidBatch: this.validateBatchNo(index,
              cellScaningListCopy,
              value),
          };
        }
        this.cellScaningList = cellScaningListCopy.slice();
        this.moduleWiseCellScaningList[this.selectedItem.index] = this.cellScaningList;
        setTimeout(() => this.updateModuleFillStatus(), 100);
      } else {
        const cellScaningListCopy = this.getCellScanningCopyList(
          index,
          this.cellScaningList.slice(),
          null,
        );
        cellScaningListCopy[index] = {
          cellBarcode: value,
          gear: '',
          index,
          gearId: `${Constants.GEAR}_${index}`,
          isValidGear: false,
        };
        this.cellScaningList = cellScaningListCopy.slice();
        this.moduleWiseCellScaningList[this.selectedItem.index] = this.cellScaningList;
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
        element.isValidGear = (gear === element.gear && element.judgementresult === Constants.OK);
      });
      return cellScaningList;
    },
    validateGear(index, cellScaningList, gear, judgementresult) {
      if (index === 0) return true;
      if (judgementresult === Constants.NOTOK) return false;
      if (!cellScaningList[0]) return false;
      return cellScaningList[0].gear === gear;
    },
    validateBatchNo(index, cellScaningList, barcode) {
      if (index === 0) return true;
      if (!cellScaningList[0]) return false;
      const validBatch = cellScaningList[0].cellBarcode.slice(13, 17);
      return validBatch === barcode.slice(13, 17);
    },
  },
};
</script>
