<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-card class="pa-1" v-if="Object.keys(torqueMasterDataArr).length">
                  <v-card-title>
                    <h3>{{ $t('torqueing') }}</h3>
                  </v-card-title>
                  <v-divider></v-divider>
                  <v-col class="pa-1" v-for="(item, key) in torqueMasterDataArr" v-bind:key="key">
                    <v-col class="pa-0" v-if="item
                      && item.totalnooftorque
                      && item.totalnooftorque !== 0" cols="12" md="12" sm="12">
                      <Torqueing :nominalTorque=item.nominaltorque :gunname=item.gunname :title="$t('torqueing')"
                        :torqueingSuccess=item.successTorque :torqueingTotal=item.totalnooftorque
                        :torqueingError=item.errorTorque></Torqueing>
                    </v-col>
                  </v-col>
                </v-card>
                <v-card class="pa-1 mt-2" v-if="childPartData.length !== 0">
                  <v-card-title>
                    <h3>{{ $t('childPart') }}</h3>
                  </v-card-title>
                  <v-divider></v-divider>
                  <v-col class="pa-0" v-if="childPartData.length !== 0" cols="12" md="12" sm="12">
                  <ChildPart :title="$t('childPart')" :childPartData="childPartData"></ChildPart>
                  </v-col>
                </v-card>
                <Sop class="mt-4" :title="$t('sop')" :imageList="sopList"></Sop>
                <v-row class="ma-4">
                  <v-btn class="text-none ml-4" color="secondary" @click="saveData">
                    {{ $t('save') }}
                  </v-btn>
                </v-row>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
      <div id="print" class="d-none d-print-block" v-for="(item, index) in latestBarcodeData" :key="`m-${index}`">
      <div class="qr">
        <qr-code :text="item.traybarcode"
          :size="qrcodeOptions.size"
          :color="qrcodeOptions.color"
          :bg-color="qrcodeOptions.bgColor"
          :error-level="qrcodeOptions.errorLevel">
        </qr-code>
      </div>
      <div class="br">
        <Barcode :value="item.traybarcode"
            :format="barcodeOptions.format"
            :lineColor="barcodeOptions.lineColor"
            :background="barcodeOptions.background"
            :fontOptions="barcodeOptions.fontOptions"
            :width="barcodeOptions.width"
            :height="barcodeOptions.height"
            :fontSize="barcodeOptions.fontSize"
            :barWidth="barcodeOptions.barWidth">
        </Barcode>
        <!-- <Barcode :value="item.traybarcode" :width=0.8 :height=50></Barcode> -->
      </div>
    </div>
    </v-card>
    <Dialog v-else :title="$t('alert')" :message="$t('inProgrssPlanningErrorMessage')" :btnText="$t('okay')"
      :dialog="dialog"></Dialog>
  </v-flex>
</template>
<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';
// import { getStartDate } from '@shopworx/services/util/date.service';
// eslint-disable-next-line import/no-unresolved
import socketioclient from 'socket.io-client';
import Printd from 'printd';
import Barcode from 'vue-barcode';
import ChildPart from './ChildPart.vue';
import Torqueing from './Torqueing.vue';
import Sop from '../../../../ui-components/widgets/sop/Sop.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'tray-assembly',
  components: {
    ChildPart,
    Torqueing,
    Sop,
    Dialog,
    Barcode,
  },
  data() {
    return {
      packBarcode: '',
      childPartMasterData: [],
      childPartData: [],
      torqueMasterData: [],
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      torqueNotOKAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      imageList: [
      ],
      plan: {},
      dialog: false,
      dayThreshold: 10,
      sopList: [],
      moduleBarcodeList: {},
      moduleList: [],
      barcodeDefinationParam: [],
      linecode: '',
      totalBatchUsedInPack: 0,
      gearForPack: '',
      latestBarcodeData: {},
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
      print: {},
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    this.linecode = this.helperMachine.linecode;
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.loggedInUserDetails = await this.getLoginUserNameID(this.me.user);
    // const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      this.getModuleTorque();
      this.fetchSOPImages();
      this.socket = socketioclient.connect('http://');
      this.socket.on('connect', () => {
        console.log('Connect');
      });
      this.socket.on('update_torque', (data) => {
        if (data.linename === this.linename) {
          if (data.status === 'disconnected') {
            console.log('DC Tool Disconnected!!!');
            return;
          }
          if (this.torqueMasterDataArr[data.gunname]) {
            const { noOfScrew } = this.torqueMasterDataArr[data.gunname];
            if (noOfScrew
            < this.torqueMasterDataArr[data.gunname].totalnooftorque) {
              const {
                maxtorque, mintorque, parametername,
              } = this.torqueMasterDataArr[data.gunname].torque;
              const torqueKey = parametername.concat('', noOfScrew);
              const obj = {
                linename: this.helperMachine.linename,
                machinename: this.helperMachine.machinename,
                customer: this.plan.customer,
                model: this.plan.model,
                variant: this.plan.variant,
                lineplanid: this.plan.lineplanid,
                planid: this.plan.planid,
                parametername: torqueKey,
                mintorque: +mintorque,
                maxtorque: +maxtorque,
                value: data.peaktorque,
                peakangle: data.peakangle,
                cycleresult: data.cycleresult,
                peaktorque: data.peaktorque,
                torqueresult: data.torqueresult,
                angleresult: data.angleresult,
                cycletime: data.cycletime,
                torquehighlimit: data.torquehighlimit,
                torquelowlimit: data.torquelowlimit,
                gunname: data.gunname,
                assetid: this.plan.assetid,
                timestamp: new Date().getTime(),
                operatorname: this.selectedOperator.operatorname,
                operatorcode: this.selectedOperator.operatorcode,
                nominaltorque: this.torqueMasterDataArr[data.gunname].nominaltorque,
                torqueingtime: data.timestamp || new Date().valueOf(),
              };
              if (data.anglelowlimit) {
                obj.anglelowlimit = data.anglelowlimit;
              }
              if (data.anglehighlimit) {
                obj.anglehighlimit = data.anglehighlimit;
              }
              obj[torqueKey] = data.peaktorque;
              // TODO Add logic based in cycleresult, torqueresult, angleresult
              if (data.cycleresult === 'P' && data.torqueresult === 'P' && data.angleresult === 'P') {
                this.torqueMasterDataArr[data.gunname].successTorque += 1;
                this.torqueMasterDataArr[data.gunname].noOfScrew += 1;
                obj.torquestatus = 'OK';
                this.torqueAllData.push(obj);
              } else {
                obj.torquestatus = 'NOTOK';
                this.torqueNotOKAllData.push(obj);
                this.torqueMasterDataArr[data.gunname].errorTorque += 1;
              }
            }
          }
        }
      });
    } else {
      this.dialog = true;
    }
    await this.fetchExtensionMaster();
    await this.fetchProductType();
    await this.fetchYearmaster();
    await this.fetchMonthMaster();
    await this.fetchDayMaster();
    await this.getBusinessTime(); // not done yet
    await this.fetchbatchMaster();
    await this.fetchLatestPackBarcode({
      linename: this.linename,
    });
  },
  mounted() {
    this.print = new Printd();
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('trayAssembly', ['barcodedata', 'moduleDefination', 'productTypeMaster', 'extensionMaster', 'batchMaster', 'modulecodeMaster', 'yearMaster', 'monthMaster', 'dayMaster', 'loading', 'planning', 'childpart', 'torque', 'sopImages', 'latestBarcode', 'latestPackBarcode']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
    ...mapState('calendar', ['businessTime']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('calendar', ['getBusinessTime']),
    ...mapActions('trayAssembly', ['saveBarcodeData', 'fetchInProgressPlanList', 'fetchChildPartData',
      'fetchTorqueData', 'fetchModulecodeMaster', 'saveBatteryPackAssemblyData', 'saveAllTorqueData',
      'saveBulkRecords', 'fetchBarcodeDefination', 'fetchLatestPackBarcode', 'fetchProductType', 'fetchSOPLink', 'getImage', 'fetchBatteryPackMaster', 'fetchExtensionMaster', 'fetchYearmaster', 'fetchMonthMaster', 'fetchDayMaster', 'fetchbatchMaster', 'fetchLatestBarcode']),
    skipClick() {
    },
    async saveChildPart() {
      const payload = {
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        customer: this.plan.customer,
        model: this.plan.model,
        variant: this.plan.variant,
        machinename: this.helperMachine.machinename,
        assetid: this.plan.assetid,
        linename: this.helperMachine.linename,
        barcode: this.latestBarcodeData[0].traybarcode,
        traybarcode: this.latestBarcodeData[0].traybarcode,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      };
      const childPartList = [];
      this.childPartData.forEach((element) => {
        const finalPayload = { ...{}, ...payload };
        finalPayload.childpartname = element.key;
        finalPayload.childpartcode = element.value;
        childPartList.push(finalPayload);
      });
      if (childPartList.length) {
        await this.saveBulkRecords({ payload: childPartList, elementName: 'childparts' });
      }
    },
    async saveAllTorqueData() {
      if (this.torqueAllData.length) {
        const combinedTorque = [...this.torqueAllData, ...this.torqueNotOKAllData];
        const newArr = combinedTorque.map((a) => {
          a.barcode = this.latestBarcodeData[0].traybarcode;
          a.traybarcode = this.latestBarcodeData[0].traybarcode;
          return a;
        });
        await this.saveBulkRecords({ payload: newArr, elementName: 'torquedata' });
      }
    },
    validateAllTorque() {
      const result = this.torqueAllData.length >= this.totalScrews;
      if (!result) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ALL_SCREWS_NOT_TIGHTEN',
        });
      }
      return result;
    },
    validateAllChildPart() {
      let scannedChildPart = 0;
      this.childPartData.forEach((element) => {
        if (element.value) {
          scannedChildPart += 1;
        }
      });
      const result = this.childPartData.length === scannedChildPart;
      if (!result) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ALL_CHILD_PART_NOT_SCANNED',
        });
      }
      return result;
    },
    async saveData() {
      if (this.validateAllTorque() && this.validateAllChildPart()) {
        await this.generateBarcodeString();
        await this.saveAllTorqueData(this.torqueAllData);
        await this.saveChildPart();
        const payload = {
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          machinename: this.helperMachine.machinename,
          assetid: this.plan.assetid,
          linename: this.helperMachine.linename,
          qualityresult: 'OK',
          traybarcode: this.latestBarcodeData[0].traybarcode,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        const response = await this.saveBatteryPackAssemblyData(payload);
        if (response) {
          this.traybarcode = '';
          this.torqueData = {};
          this.torqueAllData = [];
          this.torqueNotOKAllData = [];
          this.noOfScrew = 0;
          this.successTorque = 0;
          this.errorTorque = 0;
          this.childPartData = [];
          setTimeout(() => this.getModuleTorque(), 100);
          this.setAlert({
            show: true,
            type: 'success',
            message: 'CREATED_RECORD',
          });
        } else {
          console.log('Error in logging record');
        }
      }
    },
    async getModuleTorque() {
      this.plan.machinename = this.machinename;
      await this.fetchTorqueData(this.plan);
      await this.fetchChildPartData(this.plan);
      this.childPartMasterData = this.childpart;
      this.childPartData = [];
      let tempCtr = 0;
      await this.childPartMasterData.forEach((element) => {
        this.childPartData.push({
          key: element.childpartname,
          value: '',
          indexNo: tempCtr,
        });
        tempCtr += 1;
      });
      const torqueList = {};
      this.totalScrews = 0;
      for (let i = 0; i < this.torque.length; i += 1) {
        if (!torqueList[this.torque[i].gunname]) {
          torqueList[this.torque[i].gunname] = {};
          torqueList[this.torque[i].gunname].torque = this.torque[i];
          torqueList[this.torque[i].gunname].totalnooftorque = +this.torque[i].totalnooftorque;
          torqueList[this.torque[i].gunname].gunname = this.torque[i].gunname;
          torqueList[this.torque[i].gunname].nominaltorque = this.torque[i].nominaltorque;
          torqueList[this.torque[i].gunname].noOfScrew = 0;
          torqueList[this.torque[i].gunname].successTorque = 0;
          torqueList[this.torque[i].gunname].errorTorque = 0;
          this.totalScrews += +this.torque[i].totalnooftorque;
        }
      }
      this.torqueMasterDataArr = torqueList;
    },
    async fetchSOPImages() {
      this.isLoad = true;
      await this.fetchSOPLink(this.plan);
      const sops = [];
      if (this.sopImages.length) {
        await Promise.all(this.sopImages.map(async (d) => {
          const result = await this.getImage(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
          };
          sops.push(obj);
        }));
      }
      this.sopList = sops;
      if (this.sopList) {
        this.isLoad = false;
      }
    },
    // generate bar code function
    async generateBarcodeString() {
      await this.getBusinessTime();
      await this.fetchBatteryPackMaster({ linename: this.linename });
      // const {
      //   year, month, day, date, shiftName,
      // } = this.businessTime;
      const {
        year, month, day, date,
      } = this.businessTime;
      await this.fetchLatestBarcode({
        linename: this.linename, moduledescription: this.plan.moduledescription, date: +date,
      });
      await this.fetchLatestPackBarcode({
        linename: this.linename,
      });
      const latestBarcodeInfo = this.latestBarcode.traybarcode
        ? this.latestBarcode : { serialnumber: 0 };
      if (this.latestPackBarcode && this.latestPackBarcode.year !== +year) {
        // generate new pack barcode from start of the year
        latestBarcodeInfo.traybarcode = 0;
        latestBarcodeInfo.serialnumber = 0;
      } else {
        latestBarcodeInfo.traybarcode = this.latestPackBarcode.traybarcode;
      }
      if (this.latestBarcode.date !== +date) {
        // generate new module barcode from start of the day
        latestBarcodeInfo.serialnumber = 0;
      }
      let { serialnumber } = latestBarcodeInfo;

      const {
        companymodulecode, batterytypedescription, moduledescription, plantcode,
      } = this.plan;
      this.moduleBarcodeList = {};
      const saveBarcodeArr = [];
      serialnumber = +serialnumber + 1;
      const mKey = 'Tray';
      let moduleSerialNoLength = 4;
      this.barcodeDefinationParam = await this.fetchBarcodeDefination(this.plan.customer);
      for (let i = 0; i < this.barcodeDefinationParam.length; i += 1) {
        if (this.barcodeDefinationParam[i].barcodetype === mKey && this.barcodeDefinationParam[i].name === 'serialno') {
          moduleSerialNoLength = this.barcodeDefinationParam[i].size || moduleSerialNoLength;
        }
      }
      const newSerialNo = this.getNumber(moduleSerialNoLength, +serialnumber);
      let modulecode = '';
      if (this.plan.customer === 'TATA') {
        modulecode = 'CHL';
      } else if (this.plan.customer === 'MG') {
        modulecode = '0MG';
      }
      const obj = {
        companymodulecode,
        productcode: this.productTypeMaster.productcode,
        batterycode: batterytypedescription,
        modulecode,
        noofbatches: 0,
        extensioncode: this.extensionMaster[0].extensioncode,
        plantcode,
        linecode: 0,
        yearcode: this.yearMaster[year],
        monthcode: this.monthMaster[month],
        daycode: this.dayMaster[day],
        stagecode: 0,
        terminaltype: 0,
        shift: 0,
        serialno: newSerialNo,
      };
      let finalModulebarcode = '';
      for (let i = 0; i < this.moduleDefination[mKey].length; i += 1) {
        const key = this.moduleDefination[mKey][i];
        const value = obj[key];
        finalModulebarcode = finalModulebarcode.concat('', value);
      }
      this.moduleBarcodeList = {
        traybarcode: finalModulebarcode,
      };
      const planData = this.deleteRawFields(this.plan, true);
      /* eslint max-len: off */
      saveBarcodeArr.push({
        ...planData,
        linename: this.helperMachine.linename,
        machinename: this.helperMachine.machinename,
        noofbatches: this.totalBatchUsedInPack,
        linecode: obj.linecode,
        traybarcode: finalModulebarcode,
        moduledescription,
        serialnumber,
        assetid: this.plan.assetid,
        status: 'completed',
        createdtime: new Date().valueOf(),
      });
      // eslint-disable-next-line quotes
      await this.saveBarcodeData({ payload: saveBarcodeArr });
      const barcodeDetails = [{
        traybarcode: finalModulebarcode,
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
    async printDataOnSaveModule(barcodeArr) {
      this.latestBarcodeData = barcodeArr;
      if (this.latestBarcodeData) {
        setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 500);
      }
    },
  },
};
</script>
