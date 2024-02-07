<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4">
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row v-if="cellSortingList">
              <OCVManualCellSortingTable :selectedModule="selectedItem"
              :cellSortingList="cellSortingList"
              :onValueChange="handleocvManualCellSorting">
              </OCVManualCellSortingTable>
            </v-row>
            <v-row class="ml-2">
              <v-btn class="mt-5 mb-5" @click="saveModule()"
              color="secondary" >{{ $t('save') }}</v-btn>
            </v-row>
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
} from 'vuex';
import socketioclient from 'socket.io-client';
import OCVManualCellSortingTable from './OCVManualCellSortingTable.vue';
import Constants from '../constant/ConstantString';

export default {
  name: 'ocvManualCellSorting',
  components: {
    OCVManualCellSortingTable,
  },
  data() {
    return {
      scannedBarcode: '',
      currentIndex: 0,
      isSaveEnabled: true,
      cellSortingList: [],
      cellCountPerModule: 18,
      selectedItem: {},
      isConnectedToDevice: false,
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    this.cellCountPerModule = this.helperMachine.manualocvmaxcellscan || this.cellCountPerModule;
    this.linename = localStorage.getItem('linename');
    this.socket = socketioclient.connect('http://');
    this.socket.on('connect', () => {
      console.log('Connect');
    });
    this.socket.on('update_ocvmanualcellsorting', (data) => {
      if (data.linename === this.linename && data.machinename === this.machinename) {
        if (data.status === 'disconnected') {
          this.isConnectedToDevice = false;
          console.log('Please check the V/IR Tester device connected to system or not!!!');
          return;
        }
        this.isConnectedToDevice = true;
        if (this.cellSortingList[this.currentIndex].cellbarcode
        && this.cellSortingList[this.currentIndex]) {
          this.cellSortingList[this.currentIndex].voltage = data.voltage;
          this.cellSortingList[this.currentIndex].resistance = data.resistance;
          this.cellSortingList[this.currentIndex].timestamp = data.timestamp;
          this.cellSortingList[this.currentIndex].judgementresult = Constants.NOTOK;
          for (let i = 0; i < this.cellGear.length; i += 1) {
            const obj = this.cellGear[i];
            this.cellSortingList[this.currentIndex].assetid = obj.assetid;
            this.cellSortingList[this.currentIndex].linename = this.linename;
            this.cellSortingList[this.currentIndex].machinename = this.machinename;
            const operatorDetail = {
              operatorname: this.selectedOperator.operatorname,
              operatorcode: this.selectedOperator.operatorcode,
            };
            this.cellSortingList[this.currentIndex] = {
              ...this.cellSortingList[this.currentIndex], ...operatorDetail,
            };
            if (data.voltage > obj.minvoltage && data.voltage <= obj.maxvoltage) {
              this.cellSortingList[this.currentIndex].gear = obj.gear;
              this.cellSortingList[this.currentIndex].isValidVoltage = true;
              this.cellSortingList[this.currentIndex].judgementresult = Constants.OK;
              this.cellSortingList[this.currentIndex].gearrange = ''.concat(obj.minvoltage.toString(), ' ~ ', obj.maxvoltage.toString());
              this.isSaveEnabled = false;
              this.scannedBarcode = '';
              break;
            }
          }
          this.currentIndex += 1;
        }
      }
    });
    await this.fetchCellGear({ machinename: this.machinename });
    this.cellSortingList = this.setCellSortingList();
  },
  computed: {
    ...mapState('ocvManualCellSorting', ['loading', 'cellGear']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('ocvManualCellSorting', ['fetchCellGear', 'saveAllCellSortingData']),
    setCellSortingList() {
      const ocvCellSortingList = [];
      for (let i = 0; i < this.cellCountPerModule; i += 1) {
        ocvCellSortingList.push({
          cellbarcode: '',
          voltage: '',
          resistance: '',
          index: i,
          gear: '',
          gearrange: '',
        });
      }
      return ocvCellSortingList;
    },
    async saveModule() {
      const payload = [];
      for (let i = 0; i < this.cellSortingList.length; i += 1) {
        if (this.cellSortingList[i].voltage) {
          this.cellSortingList[i].manualmode = true;
          payload.push(this.cellSortingList[i]);
        }
      }
      const response = await this.saveAllCellSortingData(payload);
      if (response) {
        this.isSaveEnabled = false;
        this.cellSortingList = this.setCellSortingList();
        this.currentIndex = 0;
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
    },
    handleocvManualCellSorting(barcode, index) {
      this.scannedBarcode = barcode;
      if (this.cellSortingList[index]) {
        this.cellSortingList[index].cellbarcode = barcode;
      }
    },
  },
};
</script>
