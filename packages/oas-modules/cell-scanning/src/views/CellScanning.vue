<template>
  <v-flex>
  <template v-if="loading">
    <v-progress-linear indeterminate></v-progress-linear>
  </template>
  <div v-if="!dialog">
    <v-dialog
      v-model="isSaveDialog"
      width="500">
      <template v-slot:activator="{ on, attrs }">
        <v-card>
          <v-card-text>
            <v-row>
              <v-col cols="3" md="2" sm="4">
                <v-row>
                  <v-col>
                    <span><strong>{{ $t('model') }}</strong></span>
                    <pre><strong>{{ plan.moduledescription }}</strong></pre>
                  </v-col>
                </v-row>
                <v-col cols="12" >
                  <span><strong></strong></span>
                  <span><strong></strong></span>
                </v-col>
                <v-divider></v-divider>
                <v-col cols="12">
                  <div><strong class="text-green-span">{{ inprogressCompleteModule }} </strong><strong> / {{ moduleList.length }}  </strong> <strong>{{ $t('ticm') }}</strong></div>
                </v-col>
                <v-divider></v-divider>
                <v-col cols="12" >
                  <div><strong class="text-green-span">{{ cellFilledInCurrentModule }} </strong><strong> / {{ cellCountPerModule }} </strong> <strong>{{ $t('tcom') }}</strong></div>
                </v-col>
                <v-divider></v-divider>
                <v-col cols="12" >
                  <div><strong class="text-green-span">{{ filledCellAlleModule }} </strong><strong>/ {{ totalCellAlleModule }} </strong> <strong>{{ $t('tcam') }}</strong></div>
                </v-col>
                <v-divider></v-divider>
                <v-col cols="12" >
                  <v-btn class="text-none mt-2" color="secondary" @click="printData">
                      {{ $t('lastbarcode') }}
                    </v-btn>
                </v-col>
              </v-col>
              <v-col cols="12" md="10" sm="8">
                <v-row class="ml-4 mr-4 mt-4">
                  <menu-button :items="moduleList" :selectedItem="selectedItem"></menu-button>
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
                  <v-btn v-bind="attrs" v-on="on"
                  color="secondary" :disabled="!isSaveEnable">{{ $t('save') }}</v-btn>
                </v-row>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </template>
      <v-card>
        <v-card-title class="text-h5 lighten-2">
          {{ $t('alert') }}
        </v-card-title>
        <v-card-text>
          {{ $t('checkListAlertMessage') }}
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="secondary"
            class="text-none"
            @click="onPositiveResponse">
            {{ $t('yes') }}
          </v-btn>
          <v-btn
            color="secondary"
            class="text-none"
            @click="onNegativeResponse">
            {{ $t('no') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <div id="print" class="d-none d-print-block" v-for="(item, index) in latestBarcodeData" :key="`m-${index}`">
      <div class="qr">
        <qr-code :text="item.modulebarcode"
          :size="qrcodeOptions.size"
          :color="qrcodeOptions.color"
          :bg-color="qrcodeOptions.bgColor"
          :error-level="qrcodeOptions.errorLevel">
        </qr-code>
      </div>
      <div class="br">
        <Barcode :value="item.modulebarcode"
            :format="barcodeOptions.format"
            :lineColor="barcodeOptions.lineColor"
            :background="barcodeOptions.background"
            :fontOptions="barcodeOptions.fontOptions"
            :width="barcodeOptions.width"
            :height="barcodeOptions.height"
            :fontSize="barcodeOptions.fontSize"
            :barWidth="barcodeOptions.barWidth">
        </Barcode>
        <!-- <Barcode :value="item.modulebarcode" :width=0.8 :height=50></Barcode> -->
      </div>
    </div>
    <div id="printpackcode" class="d-none d-print-block" v-for="(item, index) in latestBarcodeData" :key="`p-${index}`">
      <div class="qr">
        <qr-code :text="item.packbarcode"
          :size="qrcodeOptions.size"
          :color="qrcodeOptions.color"
          :bg-color="qrcodeOptions.bgColor"
          :error-level="qrcodeOptions.errorLevel">
        </qr-code>
      </div>
      <div class="modulestring">
        <div>{{ item.modulestring }}  <br/>
          <span style="font-size: 32px;">{{ item.packbarcode }} </span>
        </div>
      </div>
    </div>
  </div>
  <Dialog v-else
    :title="$t('alert')"
    :message="$t('inProgrssPlanningErrorMessage')"
    :btnText="$t('okay')"
    :dialog="dialog"></Dialog>
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';
import Printd from 'printd';
import Barcode from 'vue-barcode';
import { getStartDate } from '@shopworx/services/util/date.service';
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import CellScanningTable from './CellScanningTable.vue';
import Constants from '../constant/ConstantString';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'ocvCellScanning',
  components: {
    MenuButton,
    CellScanningTable,
    Dialog,
    Barcode,
  },
  data() {
    return {
      qrcodeOptions: {
        color: '#000',
        bgColor: '#FFF',
        size: 80,
        errorLevel: 'L',
      },
      barcodeOptions: {
        format: 'CODE128',
        barWidth: 2,
        barHeight: 100,
        height: 50,
        width: 1,
        fontSize: 20,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
      },
      cellScaningList: [],
      moduleWiseCellScaningList: [],
      cellCountPerModule: 0,
      moduleList: [],
      selectedItem: {},
      moduleBarcodeList: {},
      plan: {},
      dialog: false,
      isSaveDialog: false,
      isSaveEnable: false,
      inprogressCompleteModule: 0,
      cellFilledInCurrentModule: 0,
      totalCellAlleModule: 0,
      filledCellAlleModule: 0,
      oldScanCellCount: 0,
      isInCompletePack: false,
      latestBarcodeData: {},
      black: '#000',
      batchPosition: {},
      shopPosition: {},
      barcodeDefinationParam: [],
      tableStyle: `
      .br {
        float: left;
      }
      .qr {
        float: left;
        padding-left: 10px;
        padding-top: 10px;
      }
      .modulestring {
        float: left;
        padding-left: 20px;
        padding-top: 10px;
        font-weight: bold;
        font-size: 26px;
      }`,
      dayThreshold: 10,
      maxBatches: 3,
      totalBatchUsedInPack: 0,
      gearForPack: '',
    };
  },
  mounted() {
    this.print = new Printd();
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    this.linecode = this.helperMachine.linecode;
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.loggedInUserDetails = await this.getLoginUserNameID(this.me.user);
    this.setLoading(true);
    await this.fetchExtensionMaster();
    await this.fetchProductType();
    await this.fetchYearmaster();
    await this.fetchMonthMaster();
    await this.fetchDayMaster();
    await this.getBusinessTime();
    await this.fetchbatchMaster();
    await this.fetchLatestPackBarcode({
      linename: this.linename,
    });
    this.setLoading(false);
    this.reset(true);
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('cellScanning', ['loading', 'latestBarcode', 'barcodedata',
      'planning', 'modulecellmaster', 'yearMaster', 'monthMaster', 'dayMaster',
      'productTypeMaster', 'modulecodeMaster', 'extensionMaster',
      'moduleDefination', 'printModuleBarcodeList', 'latestPackBarcode', 'lastScannedCell',
      'batteryPackMaster', 'batchMaster']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getLoginUserNameID', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('cellScanning', ['setLoading']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('cellScanning', ['fetchCellDetails', 'saveBarcodeData', 'saveAllCellBarcodeData',
      'fetchLatestBarcode', 'fetchInProgressPlanList', 'fetchModulecellmaster',
      'fetchProductType', 'fetchModulecodeMaster', 'fetchExtensionMaster', 'fetchYearmaster', 'fetchMonthMaster', 'fetchDayMaster',
      'fetchBarcodeDefination', 'fetchPrintModuleBarcode', 'fetchLatestScannedCell',
      'updateInProgressBarcode', 'fetchLatestPackBarcode', 'updateCellBarcodeStatus',
      'fetchBatteryPackMaster', 'fetchbatchMaster']),
    async saveModule() {
      await this.generateBarcodeString();
      await this.saveCurrentRecords();
    },
    async updateCellBarcodeList(packbarcode = null) {
      const { date } = this.businessTime;
      await this.fetchLatestScannedCell({ linename: this.linename, date: +date, packbarcode });
      this.lastScanBatchNos = [];
      this.lastScanYearMonth = [];
      this.lastScanShops = [];
      this.cellbarcodeList = [];
      this.firstCellDetails = {};
      const tempBatchObj = {};
      const tempShopObj = {};
      const tempYearMonthObj = {};
      for (let b = 0; b < this.lastScannedCell.length; b += 1) {
        const newBatch = this.lastScannedCell[b].cellbarcode.slice((this.batchPosition.start || 14), (this.batchPosition.end || 17));
        const newShop = this.lastScannedCell[b].cellbarcode.slice((this.shopPosition.start || 12), (this.shopPosition.end || 14));
        const freezeYearMonth = this.lastScannedCell[b].cellbarcode.slice((this.shopPosition.end || 14), (this.batchPosition.start || 16));
        tempYearMonthObj[freezeYearMonth] = {};
        tempBatchObj[newBatch] = {};
        tempShopObj[newShop] = {};
        this.cellbarcodeList.push(this.lastScannedCell[b].cellbarcode);
        this.firstCellDetails = this.lastScannedCell[b];
      }
      this.lastScanBatchNos = Object.keys(tempBatchObj);
      this.lastScanYearMonth = Object.keys(tempYearMonthObj);
      this.lastScanShops = Object.keys(tempShopObj);
    },
    async reset(onStartup) {
      this.cellScaningList = [];
      this.moduleWiseCellScaningList = [];
      this.cellCountPerModule = 0;
      this.moduleList = [];
      this.selectedItem = {};
      this.moduleBarcodeList = {};
      this.gearForPack = '';
      this.machinename = localStorage.getItem('selectedSubAsset');
      this.linename = localStorage.getItem('linename');
      this.linecode = this.helperMachine.linecode;
      const response = await this.fetchInProgressPlanList({
        machinename: this.machinename, linename: this.linename,
      });
      if (response) {
        this.plan = this.planning;
        this.barcodeDefinationParam = await this.fetchBarcodeDefination(this.plan.customer);
        this.setBatchShopPosition(this.barcodeDefinationParam);
        if (onStartup) {
          await this.updateCellBarcodeList(this.latestPackBarcode.packbarcodestring);
        }
        await this.fetchModulecellmaster({
          linename: this.plan.linename,
          customer: this.plan.customer,
          variant: this.plan.variant,
        });
        const batch = this.modulecellmaster.length ? (this.modulecellmaster[0].maxbatches || this.maxBatches) : 3;
        this.maxBatches = batch;
        let cellCount = 0;
        const { date } = this.businessTime;
        await this.fetchLatestBarcode({ linename: this.linename, moduledescription: this.plan.moduledescription, date: +date });
        this.latestBarcode.moduleorder = this.latestBarcode.moduleorder === undefined ? 0 : this.latestBarcode.moduleorder;
        if ((this.latestBarcode.status === 'complete') || (this.latestBarcode.moduleorder === this.modulecellmaster.length)) {
          this.modulecellmaster.forEach((value, index) => {
            cellCount += value.numberofcells;
            this.moduleList.push({
              ...{
                isFilled: false,
                index,
              },
              ...value,
            });
          });
          this.filledCellAlleModule = 0;
          this.inprogressCompleteModule = 1;
          [this.selectedItem] = this.moduleList;
          this.isInCompletePack = false;
          // reset fields
          this.firstCellDetails = '';
          this.lastScanBatchNos = [];
          this.lastScanYearMonth = [];
          this.lastScanShops = [];
          this.cellbarcodeList = [];
        } else {
          this.inprogressCompleteModule = 1;
          this.modulecellmaster.forEach((module, index) => {
            cellCount += module.numberofcells;
            if (module.moduleorder <= this.latestBarcode.moduleorder) {
              this.inprogressCompleteModule += 1;
              this.oldScanCellCount += module.numberofcells;
              this.moduleList.push({
                ...{
                  isFilled: true,
                  index,
                },
                ...module,
              });
            } else {
              this.moduleList.push({
                ...{
                  isFilled: false,
                  index,
                },
                ...module,
              });
            }
          });
          this.filledCellAlleModule = this.oldScanCellCount;
          this.isInCompletePack = true;
          this.selectedItem = this.moduleList[this.latestBarcode.moduleorder];
        }
        this.cellCountPerModule = this.selectedItem?.numberofcells;
        this.cellScaningList = this.setCellScaningList();
        this.totalCellAlleModule = cellCount;
        this.cellFilledInCurrentModule = 0;
        await this.fetchModulecodeMaster(this.plan.moduledescription);
      } else {
        this.dialog = true;
      }
    },
    setBatchShopPosition(barcodeDefinationParam) {
      this.batchPosition = {};
      this.shopPosition = {};
      for (let i = 0; i < barcodeDefinationParam.length; i += 1) {
        if (barcodeDefinationParam[i].barcodetype === 'Cell' && barcodeDefinationParam[i].name === 'batchno') {
          this.batchPosition = {
            start: barcodeDefinationParam[i].position,
            end: +barcodeDefinationParam[i].position + +barcodeDefinationParam[i].size,
          };
        }
        if (barcodeDefinationParam[i].barcodetype === 'Cell' && barcodeDefinationParam[i].name === 'plant') {
          this.shopPosition = {
            start: barcodeDefinationParam[i].position,
            end: +barcodeDefinationParam[i].position + +barcodeDefinationParam[i].size,
          };
        }
      }
    },
    async saveCurrentRecords() {
      if (this.barcodedata) {
        const cellPayload = [];
        const today = new Date();
        const dateTimestamp = today.getTime();
        let month = today.getMonth() + 1;
        month = month < 10 ? `0${month}` : month;
        let date = today.getDate();
        date = date < 10 ? `0${date}` : date;
        const dateStr = `${today.getFullYear()}-${month}-${date} `;
        const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
        const cells = this.moduleWiseCellScaningList[this.selectedItem.index];
        let isInValid = false;
        const { packbarcode } = this.moduleBarcodeList;
        cells.forEach((cell) => {
          let item = {
            linename: this.linename,
            machinename: this.machinename,
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            customer: this.plan.customer,
            model: this.plan.model,
            variant: this.plan.variant,
            assetid: this.plan.assetid,
            packbarcode,
            cellscantime: cell.cellscantime,
            modulebarcode: this.moduleBarcodeList.modulebarcode,
            status: cell.judgementresult,
            datetime: dateStr + timeStr,
            timestamp: dateTimestamp,
            modulename: this.moduleList[this.selectedItem.index].modulename,
            moduleorder: this.moduleList[this.selectedItem.index].moduleorder,
            operatorname: this.selectedOperator.operatorname,
            operatorcode: this.selectedOperator.operatorcode,
          };
          if (!isInValid) {
            isInValid = cell.isInValid;
          }
          // TODO remove fields from above payload
          item = { ...item, ...cell.ocvcell, ...this.deleteRawFields(this.plan) };
          item.status = 'inProgress';
          cellPayload.push(item);
        });
        const response = await this.saveAllCellBarcodeData(cellPayload);
        if (response) {
          this.isSaveEnable = false;
          this.setAlert({
            show: true,
            type: 'success',
            message: 'CREATED_RECORD',
          });
          const remainingList = this.moduleList.filter((module) => module.isFilled === false);
          this.inprogressCompleteModule = this.moduleList.length - (remainingList.length === 0 ? remainingList.length : remainingList.length - 1);
          if (remainingList.length > 0) {
            this.handleStationClick(remainingList[0]);
            await this.updateCellBarcodeList(packbarcode);
          } else {
            this.latestBarcode.moduleorder = 0;
            if (this.moduleList.length === 1) {
              await this.updateInProgressBarcode(packbarcode);
              await this.updateCellBarcodeStatus(packbarcode);
              this.reset();
            } else {
              await this.updateInProgressBarcode(this.latestBarcode.packbarcodestring);
              await this.updateCellBarcodeStatus(this.latestBarcode.packbarcodestring);
              this.reset();
            }
          }
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ERROR_CREATING_RECORD',
          });
        }
      }
    },
    async generateBarcodeString() {
      await this.getBusinessTime();
      await this.fetchBatteryPackMaster({ linename: this.linename });
      const {
        year, month, day, date, shiftName,
      } = this.businessTime;
      await this.fetchLatestBarcode({
        linename: this.linename, moduledescription: this.plan.moduledescription, date: +date,
      });
      await this.fetchLatestPackBarcode({
        linename: this.linename,
      });
      const latestBarcodeInfo = this.latestBarcode.packbarcode
        ? this.latestBarcode : { serialnumber: 0 };
      if (this.latestPackBarcode && this.latestPackBarcode.year !== +year) {
        // generate new pack barcode from start of the year
        latestBarcodeInfo.packbarcode = 0;
        latestBarcodeInfo.serialnumber = 0;
      } else {
        latestBarcodeInfo.packbarcode = this.latestPackBarcode.packbarcode;
      }
      if (this.latestBarcode.date !== +date) {
        // generate new module barcode from start of the day
        latestBarcodeInfo.serialnumber = 0;
      }
      let { packbarcode, serialnumber } = latestBarcodeInfo;
      const {
        companymodulecode, batterytypedescription, moduledescription, plantcode, stagecode,
      } = this.plan;
      this.moduleBarcodeList = {};
      const saveBarcodeArr = [];
      const module = this.moduleList[this.selectedItem.index];
      serialnumber = +serialnumber + 1;
      if (this.latestBarcode.status !== 'inProgress') {
        packbarcode = +packbarcode + 1;
      }
      const mKey = 'Module';
      const pKey = 'Pack';
      let packNoLength = 6;
      let moduleSerialNoLength = 4;
      for (let i = 0; i < this.barcodeDefinationParam.length; i += 1) {
        if (this.barcodeDefinationParam[i].barcodetype === pKey && this.barcodeDefinationParam[i].name === 'packno') {
          packNoLength = this.barcodeDefinationParam[i].size || packNoLength;
        } else if (this.barcodeDefinationParam[i].barcodetype === mKey && this.barcodeDefinationParam[i].name === 'serialno') {
          moduleSerialNoLength = this.barcodeDefinationParam[i].size || moduleSerialNoLength;
        }
      }
      const packNo = this.createPackNo(packNoLength, +packbarcode);
      packbarcode = +packNo;
      const newSerialNo = this.getNumber(moduleSerialNoLength, +serialnumber);
      let modulecode = '';
      for (let i = 0; i < this.modulecodeMaster.length; i += 1) {
        if (module.modulename === this.modulecodeMaster[i].modulename) {
          modulecode = this.modulecodeMaster[i].modulecode;
          break;
        }
      }
      const obj = {
        companymodulecode,
        productcode: this.productTypeMaster.productcode,
        batterycode: batterytypedescription,
        modulecode,
        noofbatches: this.batchMaster[this.totalBatchUsedInPack],
        extensioncode: this.extensionMaster[0].extensioncode,
        plantcode,
        linecode: this.linecode,
        yearcode: this.yearMaster[year],
        monthcode: this.monthMaster[month],
        daycode: this.dayMaster[day],
        stagecode,
        terminaltype: module.terminaltype,
        shift: 0,
        serialno: newSerialNo,
        packno: packNo,
      };
      // this logic is for MG Line only
      if (this.plan.customer === 'MG') {
        const shiftPos = shiftName.split(' ')[1];
        obj.shift = shiftPos;
      }
      let finalModulebarcode = '';
      for (let i = 0; i < this.moduleDefination[mKey].length; i += 1) {
        const key = this.moduleDefination[mKey][i];
        const value = obj[key];
        finalModulebarcode = finalModulebarcode.concat('', value);
      }
      let packbarcodestring = '';
      for (let i = 0; i < this.moduleDefination[pKey].length; i += 1) {
        const key = this.moduleDefination[pKey][i];
        const value = obj[key];
        packbarcodestring = packbarcodestring.concat('', value);
      }
      const modulestring = module.terminaltype === '1' ? module.modulename.concat(' (+ve)') : module.modulename.concat(' (-ve)');
      this.moduleBarcodeList = {
        modulebarcode: finalModulebarcode,
        packbarcode: packbarcodestring,
      };
      const planData = this.deleteRawFields(this.plan, true);
      /* eslint max-len: off */
      saveBarcodeArr.push({
        ...planData,
        linename: this.linename,
        machinename: this.machinename,
        gear: this.gearForPack,
        noofbatches: this.totalBatchUsedInPack,
        modulename: module.modulename,
        linecode: obj.linecode,
        modulebarcode: finalModulebarcode,
        packbarcodestring,
        modulestring,
        moduledescription,
        serialnumber,
        packbarcode,
        assetid: this.plan.assetid,
        status: 'inProgress',
        moduleorder: this.selectedItem.moduleorder,
        createdtime: new Date().valueOf(),
      });
      await this.saveBarcodeData({ payload: saveBarcodeArr });
      const barcodeDetails = [{
        modulebarcode: finalModulebarcode, modulestring, packbarcodestring, packbarcode: packbarcodestring,
      }];
      this.printDataOnSaveModule(barcodeDetails);
    },
    getNumber(maxChar = 4, current) {
      const currentLength = current.toString().length;
      let newString = '';
      let i = 0;
      while (i < (maxChar - currentLength)) {
        newString += '0';
        i += 1;
      }
      return newString.concat(current);
    },
    createPackNo(packnolength, no) {
      let isChange = false;
      for (let i = 0; i < this.batteryPackMaster.length; i += 1) {
        const temp = this.batteryPackMaster[i];
        const previous = this.batteryPackMaster[i - 1] ? this.batteryPackMaster[i - 1] : '';
        if (no <= this.batteryPackMaster[0].firstpackno) {
          no = this.getNumber(packnolength, +this.batteryPackMaster[0].firstpackno);
          isChange = true;
          break;
        }
        if (temp.firstpackno <= +no && temp.lastpackno >= +no) {
          no = this.getNumber(packnolength, +no);
          isChange = true;
          break;
        } else if (previous.lastpackno < +no && temp.firstpackno >= +no) {
          no = +temp.firstpackno;
          no = this.getNumber(packnolength, +no);
          isChange = true;
          break;
        }
      }
      if (!isChange) {
        no = this.getNumber(packnolength, +no);
      }
      return no;
    },
    setCellScaningList() {
      const cellList = [];
      for (let i = 0; i < this.cellCountPerModule; i += 1) {
        cellList.push({
          cellBarcode: '',
          gear: '',
          index: i,
          isDublicate: false,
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
        const filterList = this.cellScaningList.filter((cellScan) => cellScan.cellBarcode !== '');
        this.cellFilledInCurrentModule = filterList.length;
      } else {
        this.cellScaningList = this.setCellScaningList();
        this.cellFilledInCurrentModule = 0;
      }
    },
    verifySaveButtonStatus() {
      let isSaveBtn = true;
      this.moduleWiseCellScaningList.forEach((cellList) => {
        if (cellList) {
          cellList.forEach((cell) => {
            if (!cell.cellBarcode) {
              isSaveBtn = false;
            }
          });
        } else {
          isSaveBtn = false;
        }
      });
      this.isSaveEnable = isSaveBtn;
    },
    countTotalFiledCell() {
      let count = 0;
      if (this.isInCompletePack) {
        count = this.oldScanCellCount;
      }
      this.moduleWiseCellScaningList.forEach((cellList) => {
        const filterList = cellList.filter((cellScan) => cellScan.cellBarcode !== '');
        count += filterList.length;
      });
      this.filledCellAlleModule = count;
    },
    validateCell(cell) {
      let errorMessage = null;
      if (!cell) {
        errorMessage = 'CELL_NOT_FOUND';
      } else if (!cell.isValidBatch) {
        // errorMessage = 'INVALID_BATCH';
      } else if (!cell.isValidGear) {
        errorMessage = 'INVALID_GEAR';
      } else if (!cell.isValidBatch) {
        errorMessage = 'INVALID_BATCH';
      } else if (!cell.isValidShop) {
        errorMessage = 'INVALID_CELLPLANT';
      } else if (!cell.isValidYearMonth) {
        errorMessage = 'INVALID_CELLYEARMONTH';
      }
      if (errorMessage !== null) {
        this.setAlert({
          show: true,
          type: 'error',
          message: errorMessage,
        });
      }
    },
    checkDuplicateCell(index, cellScaningListCopy, value) {
      let isDublicate = false;
      for (let i = 0; i < cellScaningListCopy.length; i += 1) {
        if (i !== index && cellScaningListCopy[i].cellBarcode === value) {
          isDublicate = true;
        }
      }
      return isDublicate;
    },
    async handleCellScanning(value, index) {
      if (value !== '') {
        const now = new Date().valueOf();
        const startdate = getStartDate(now, this.dayThreshold);
        const records = await this.fetchCellDetails({
          cellBarcode: value, index, startdate,
        });
        const record = records && records.length ? records[0] : {};
        const cellScaningListCopy = this.getCellScanningCopyList(
          index,
          this.cellScaningList.slice(),
          record ? record.gear : null,
        );
        const shopDetails = this.validateShop(index,
          cellScaningListCopy,
          value);
        // Added Cell Year Month validation
        const freezYearMonth = this.validateYearMonth(index,
          cellScaningListCopy,
          value);
        const batchDetails = this.validateBatchNo(index,
          cellScaningListCopy,
          value);
        // Added Cell Year Month validation
        let totalCellYearMonth = this.cellYearMonthList || {};
        if (record._id) {
          const currentCell = {
            _id: record._id,
            cellBarcode: record.cellbarcode,
            gear: record.gear || '-',
            gearId: `${Constants.GEAR}_${index}`,
            index,
            isDuplicateCell: false,
            isValidGear: this.validateGear(index,
              cellScaningListCopy,
              record.gear,
              record.judgementresult),
            judgementresult: record.judgementresult,
            isValidBatch: batchDetails.isValid,
            batchno: batchDetails.newBatch,
            isValidShop: shopDetails.isValid,
            shop: shopDetails.newShop,
            isValidYearMonth: freezYearMonth.isValid,
            cellyearmonth: freezYearMonth.newYearMonth,
          };
          if (currentCell.isValidGear) {
            this.gearForPack = record.gear;
          }
          // above Added Cell Year Month validation
          cellScaningListCopy[index] = currentCell;
          this.validateCell(currentCell);
          let batchTempArr = [];
          let shopTempArr = [];
          let yearMonthTempArr = [];
          // Added Cell Year Month validation
          totalCellYearMonth = {};
          for (let i = 0; i < cellScaningListCopy.length; i += 1) {
            if (cellScaningListCopy[i].batchno !== undefined) {
              batchTempArr = Array.from(new Set([...batchTempArr, ...[cellScaningListCopy[i].batchno]]));
            }
            if (cellScaningListCopy[i].shop !== undefined) {
              shopTempArr = Array.from(new Set([...shopTempArr, ...[cellScaningListCopy[i].shop]]));
            }
            // Added Cell Year Month validation
            if (cellScaningListCopy[i].cellyearmonth !== undefined) {
              yearMonthTempArr = Array.from(new Set([...yearMonthTempArr, ...[cellScaningListCopy[i].cellyearmonth]]));
              totalCellYearMonth[cellScaningListCopy[i].cellyearmonth] = {};
            }
            if (i !== index && cellScaningListCopy[index].cellBarcode === cellScaningListCopy[i].cellBarcode) {
              cellScaningListCopy[index].isDuplicateCell = true;
            }
          }
          // Added Cell Year Month validation
          this.cellYearMonthList = totalCellYearMonth;
          const allBatchs = Array.from(new Set([...this.lastScanBatchNos, ...batchTempArr]));
          const allShops = Array.from(new Set([...this.lastScanShops, ...shopTempArr]));
          const allCellYearMonth = Array.from(new Set([...this.lastScanYearMonth, ...yearMonthTempArr]));
          // check duplicate cell in all cell of current battery pack
          cellScaningListCopy[index].isDuplicateCell = cellScaningListCopy[index].isDuplicateCell ? true : this.cellbarcodeList.includes(cellScaningListCopy[index].cellBarcode);
          currentCell.multipleBatches = allBatchs.length;
          // Added Cell Year Month validation
          currentCell.colorCode = this.priority(currentCell, allBatchs, allShops, allCellYearMonth);
          cellScaningListCopy[index].cellscantime = new Date().valueOf();
          cellScaningListCopy[index] = { ...cellScaningListCopy[index], ...{ ocvcell: this.deleteRawFields(record) } };
          this.totalBatchUsedInPack = allBatchs.length;
        } else {
          const currentCell = {
            _id: `no_id_${index}`,
            cellBarcode: value,
            gear: '-',
            index,
            isDuplicateCell: false,
            gearId: `${Constants.GEAR}_${index}`,
            isInValid: true,
            isValidGear: false,
            isValidBatch: false,
            colorCode: this.priority(record),
          };
          cellScaningListCopy[index] = currentCell;
          this.validateCell(cellScaningListCopy[index]);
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
          isInValid: false,
          isValidGear: false,
        };
        this.cellScaningList = cellScaningListCopy.slice();
        this.moduleWiseCellScaningList[this.selectedItem.index] = this.cellScaningList;
      }
      this.verifySaveButtonStatus();
      const filterList = this.cellScaningList.filter((cellScan) => cellScan.cellBarcode !== '');
      this.cellFilledInCurrentModule = filterList.length;
      this.countTotalFiledCell();
    },
    deleteRawFields(data, isPlan) {
      if (isPlan) {
        delete data.scheduledstart;
        delete data.scheduledend;
        delete data.actualstart;
        delete data.starred;
        delete data.sortindex;
        delete data.status;
        delete data.delaytime;
        delete data.activecavity;
        delete data.plannedquantity;
        delete data.stdcycletime;
        delete data.familyName;
        delete data.linestdcycletime;
      }
      delete data._id;
      delete data.date;
      delete data.linename;
      delete data.machinename;
      delete data.elementName;
      delete data.siteId;
      delete data.year;
      delete data.month;
      delete data.week;
      delete data.day;
      delete data.hour;
      delete data.shiftName;
      delete data.isBreak;
      delete data.breakName;
      delete data.isHoliday;
      delete data.holidayName;
      delete data.shiftHour;
      delete data.displayHour;
      delete data.hourlyBreakTime;
      delete data.hourlyAvailableTime;
      delete data.shiftBreakTime;
      delete data.shiftAvailableTime;
      delete data.elementId;
      delete data.customerId;
      delete data.userId;
      delete data.createdTimestamp;
      delete data.modifiedtimestamp;
      delete data.questions;
      return data;
    },
    updateModuleFillStatus() {
      const filterList = this.cellScaningList.filter((cellScan) => cellScan.cellBarcode === '');
      if (filterList.length === 0) {
        const currentIndex = this.selectedItem.index;
        this.moduleList.forEach((element) => {
          element.isFilled = (currentIndex === element.index ? true : element.isFilled);
        });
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
      if (!this.firstCellDetails.gear && index === 0) return true;
      const firstCell = this.firstCellDetails.gear ? this.firstCellDetails : { ...cellScaningList[0], cellbarcode: cellScaningList[0].cellBarcode };
      if (judgementresult === Constants.NOTOK) return true;
      if (!firstCell.gear) return false;
      return firstCell.gear === gear;
    },
    // Added Cell Year Month validation
    validateYearMonth(index, cellScaningList, barcode) {
      if (!barcode) return {};
      if (!this.firstCellDetails.gear && index === 0) {
        return { isValid: true, newYearMonth: barcode.slice((this.shopPosition.end || 14), (this.batchPosition.start || 16)) };
      }
      const firstCell = this.firstCellDetails.gear ? this.firstCellDetails : { ...cellScaningList[0], cellbarcode: cellScaningList[0].cellBarcode };
      if (!firstCell) return false;
      const validYearMonth = firstCell.cellbarcode.slice((this.shopPosition.end || 14), (this.batchPosition.start || 16));
      const newYearMonth = barcode.slice((this.shopPosition.end || 14), (this.batchPosition.start || 16));
      return { isValid: validYearMonth === newYearMonth, newYearMonth };
    },
    validateShop(index, cellScaningList, barcode) {
      if (!barcode) return {};
      if (!this.firstCellDetails.gear && index === 0) return { isValid: true, newShop: barcode.slice((this.shopPosition.start || 12), (this.shopPosition.end || 14)) };
      const firstCell = this.firstCellDetails.gear ? this.firstCellDetails : { ...cellScaningList[0], cellbarcode: cellScaningList[0].cellBarcode };
      if (!firstCell) return false;
      const validShop = firstCell.cellbarcode.slice((this.shopPosition.start || 12), (this.shopPosition.end || 14));
      const newShop = barcode.slice((this.shopPosition.start || 12), (this.shopPosition.end || 14));
      return { isValid: validShop === newShop, newShop };
    },
    validateBatchNo(index, cellScaningList, barcode) {
      if (!barcode) return {};
      if (!this.firstCellDetails.gear && index === 0) return { isValid: true, newBatch: barcode.slice((this.batchPosition.start || 14), (this.batchPosition.end || 17)) };
      const firstCell = this.firstCellDetails.gear ? this.firstCellDetails : { ...cellScaningList[0], cellbarcode: cellScaningList[0].cellBarcode };
      if (!firstCell) return false;
      const validBatch = firstCell.cellbarcode.slice((this.batchPosition.start || 14), (this.batchPosition.end || 17));
      const newBatch = barcode.slice((this.batchPosition.start || 14), (this.batchPosition.end || 17));
      return { isValid: validBatch === newBatch, newBatch };
    },
    async priority(cellInfo, totalBatch = [], totalShop = [], allCellYearMonth = []) {
      let cellClass = '';
      let multipleBatch = cellInfo.multipleBatches;
      cellInfo.isInValid = false;
      multipleBatch = await this.getLoopingData(this.maxBatches, totalBatch, cellInfo.batchno, false);
      // for (let i = 0; i < this.maxBatches && i < totalBatch.length; i += 1) {
      //   if (totalBatch[i] === cellInfo.batchno) {
      //     multipleBatch = this.maxBatches - 1;
      //     break;
      //   }
      // }

      let isSingleShop = false;
      isSingleShop = await this.getLoopingData(1, totalShop, cellInfo.shop, true);
      // for (let i = 0; i < 1 && i < totalShop.length; i += 1) {
      //   if (totalShop[i] === cellInfo.shop) {
      //     isSingleShop = true;
      //     break;
      //   }
      // }
      // // Added Cell Year Month validation
      let isYearMonth = false;
      isYearMonth = await this.getLoopingData(1, allCellYearMonth, cellInfo.cellyearmonth, true);
      // for (let i = 0; i < 1 && i < allCellYearMonth.length; i += 1) {
      //   if (allCellYearMonth[i] === cellInfo.cellyearmonth) {
      //     isYearMonth = true;
      //     break;
      //   }
      // }
      if (!cellInfo._id) {
        cellClass = 'gear-not-in-ocv';
        cellInfo.isInValid = true;
      } else if (!isSingleShop) {
        cellClass = 'multiple-shop';
        cellInfo.isInValid = true;
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Cell Plantcode is not matched',
        });
      } else if (!isYearMonth) {
        // Added Cell Year Month validation
        cellClass = 'multiple-yearmonth';
        cellInfo.isInValid = true;
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Cell Month is not matched',
        });
      } else if (cellInfo.isDuplicateCell) {
        cellClass = 'duplicate-cell';
        cellInfo.isInValid = true;
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Duplicate Cell',
        });
      } else if (cellInfo._id && cellInfo.judgementresult !== 'OK') {
        cellClass = 'judgementresult-not-ok';
        cellInfo.isInValid = true;
      } else if (multipleBatch > this.maxBatches) {
        cellClass = 'multiple-batches';
        cellInfo.isInValid = true;
        this.setAlert({
          show: true,
          type: 'error',
          message: `More than ${this.maxBatches} batches scanned`,
        });
      } else if (!cellInfo.isValidGear) {
        cellClass = 'not-match-with-first-cell';
        cellInfo.isInValid = true;
      } else {
        cellClass = 'ok-cell';
      }
      return cellClass;
    },
    async printDataOnSaveModule(barcodeArr) {
      this.latestBarcodeData = barcodeArr;
      if (this.latestBarcodeData) {
        setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 500);
        setTimeout(() => this.print.print(document.getElementById('printpackcode'), [this.tableStyle]), 1000);
      }
    },
    async printData() {
      await this.getBusinessTime();
      const { date } = this.businessTime;
      await this.fetchLatestBarcode({
        linename: this.linename, moduledescription: this.plan.moduledescription, date: +date,
      });
      if (this.latestBarcode.packbarcodestring) {
        const { modulebarcode, modulestring, packbarcodestring } = this.latestBarcode;
        const barcodeArr = [];
        barcodeArr.push({
          modulebarcode, modulestring, packbarcodestring, packbarcode: packbarcodestring,
        });
        this.latestBarcodeData = barcodeArr;
        if (this.latestBarcodeData) {
          setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 500);
          setTimeout(() => this.print.print(document.getElementById('printpackcode'), [this.tableStyle]), 1000);
        }
        // console.log(`Print Barcode ${JSON.stringify(barcodeArr)}`);
      } else {
        console.log(`No barcode presnet for current date ${date}`);
      }
    },
    onPositiveResponse() {
      this.isSaveDialog = false;
      const cells = this.moduleWiseCellScaningList[this.selectedItem.index];
      let isInValid = false;
      cells.forEach((cell) => {
        if (!isInValid) {
          isInValid = cell.isInValid;
        }
      });
      if (isInValid) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please correct Invalid Cell',
        });
      } else {
        this.saveModule();
      }
    },
    onNegativeResponse() {
      this.isSaveDialog = false;
    },
    getLoopingData(maxNo, arr1, condition, isBoolean) {
      debugger;
      let retData;
      console.log(maxNo, arr1, condition, isBoolean);
      for (let i = 0; i < maxNo && i < arr1.length; i += 1) {
        if (arr1[i] === condition) {
          if (!isBoolean) {
            retData = maxNo - 1;
            break;
          } else if (isBoolean) {
            retData = true;
            break;
          }
        }
      }
      return retData;
    },
  },
};
</script>

<style>
.text-green-span {
  color: green !important;
}

.br {
  float: left;
}

.qr {
  float: left;
  padding-left: 10px;
  padding-top: 10px;
}
</style>
