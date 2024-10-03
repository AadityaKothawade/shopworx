<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <div>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense @change="verifyBarcode" v-model.trim="batteryPackBarCode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('altLabel') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
                <!-- TODO remove v-if for display the device status -->
                <v-col class="pa-2 pt-5">
                  <v-row v-for="(item, key, index) in deviceStatus" v-bind:key="index">
                    <strong :class="getStatus(item)"> {{ key }}  </strong>
                  </v-row>
                </v-col>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-card class="pa-1" v-if="altmasters.length !== 0">
                  <v-row>
                    <v-col cols="12" md="12" sm="12">
                    <ALTTestResult :title="$t('altTesting')" :buttonText="$t('startTest')"
                    :altMasterData="altmasters" :testResult="isTestPassed"
                    @buttonClick="startTest"/>
                  </v-col>
                  </v-row>
                </v-card>
                <v-card class="pa-1" v-if="Object.keys(torqueMasterDataArr).length">
                  <v-card-title>
                    <h3>{{$t('torqueing')}}</h3>
                    </v-card-title>
                  <v-divider></v-divider>
                <v-col class="pa-1" v-for="(item, key) in torqueMasterDataArr" v-bind:key="key">
                 <v-col class="pa-0" v-if="item
                 && item.totalnooftorque
                 && item.totalnooftorque !== 0"
                  cols="12" md="12" sm="12">
                    <Torqueing
                    :nominalTorque=item.nominaltorque
                    :gunname=item.gunname
                    :title="$t('torqueing')"
                    :torqueingSuccess=item.successTorque
                    :torqueingTotal=item.totalnooftorque
                    :torqueingError=item.errorTorque></Torqueing>
                  </v-col>
                </v-col>
                </v-card>
                <ALTTestPhotos class="mt-4" :title="$t('photos')"
                :imageList="imageList" :buttonText="$t('refresh')"
                :isLoad=isLoad
                @buttonClick="refreshData"/>
                <v-btn class="text-none mt-4" color="secondary" @click="saveData(true)"
                :disabled="!isTestPassed">
                  {{ $t('save') }}
                </v-btn>
                <v-btn class="text-none mt-4 ml-4" color="red" @click="saveData(false)"
                :disabled="!isFail">
                  {{ $t('fail') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <div id="print" class="d-none d-print-block">
          <table style="width:310px; padding-left:5px; height: 155px;">
            <tr>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                <b v-if="isTestPassed == false">AIR FAIL</b>
                <b v-if="isTestPassed == true">AIR OK</b>
              </td>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                <b>{{ currentDate }}</b>
              </td>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                <b>{{ currentTime }}</b>
              </td>
            </tr>
            <tr>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                PACK NO
              </td>
              <td colspan = "2" style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                <b>{{ batteryPackBarCode }}</b>
              </td>
            </tr>
            <tr>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                PACK NAME
              </td>
              <td colspan = "2"  style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                <b>{{ model }}</b>
              </td>
            </tr>
            <tr>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
                BODY
              </td>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              v-if="customer!='MG'"
              >
                COOLANT
              </td>
              <td style="
              text-align: center;font-size:12px !important; font-weight: bold; color: #000;"
              >
                STATION
              </td>
            </tr>
            <tr>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              >
               <b>{{ bodyTestValue }}</b>
              </td>
              <td style="
              text-align: start;font-size:12px !important; font-weight: bold; color: #000;"
              v-if="customer!='MG'"
              >
                <b>{{ coolantTestValue }}</b>
              </td>
              <td style="
              text-align: center;font-size:12px !important; font-weight: bold; color: #000;"
              >
               <b>{{ machinename }}</b>
              </td>
            </tr>
          </table>
        </div>
        </div>
      </v-card-text>
    </v-card>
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
import { getStartDate } from '@shopworx/services/util/date.service';
import socketioclient from 'socket.io-client';
import ALTTestResult from './ALTTestResult.vue';
import ALTTestPhotos from './ALTTestPhotos.vue';
import Torqueing from './Torqueing.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'alt-testing',
  components: {
    ALTTestResult,
    ALTTestPhotos,
    Torqueing,
    Dialog,
  },
  data() {
    return {
      linename: null,
      model: '',
      customer: '',
      batteryPackBarCode: '',
      isTestPassed: null,
      altmasters: [],
      imageList: [],
      isFail: false,
      socketDataCounter: 0,
      plan: {},
      dialog: false,
      isLoad: false,
      torqueMasterData: [],
      torqueNotOKAllData: [],
      torqueMasterDataArr: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      currentDate: '',
      currentTime: '',
      bodyTestValue: '',
      coolantTestValue: '',
      deviceStatus: {},
      tableStyle: `
      td {
        padding: 4px;
      }`,
    };
  },
  mounted() {
    this.print = new Printd();
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.loggedInUserDetails = await this.getLoginUserNameID(this.me.user);
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      this.socket = socketioclient.connect('http://');
      this.socket.on('connect', () => {
        console.log('Connect');
      });
      this.socket.on('update_alttest', (data) => {
        if (data.linename === this.linename) {
          if (data.status === 'disconnected') {
            console.log(`${data.testtype} device Disconnected!!!`);
            // this.deviceStatus[data.testtype] = data.status;
            return;
          }
          if (data.status === 'connected') {
            console.log(`${data.testtype} device connected!!!`);
            // this.deviceStatus[data.testtype] = data.status;
            return;
          }
          if (this.batteryPackBarCode !== ''
            && this.model.toLowerCase().includes(data.modelname.toLowerCase())) {
            this.socketDataCounter += 1;
            const objIndex = this.altmasters.findIndex(
              ((obj) => (obj.parametername === data.testtype)),
            );
            if (objIndex > -1) {
              const obj = this.altmasters[objIndex];
              obj.physicalValue = data.testvalue;
              obj.isValid = data.testresult === 'OK';
              obj.unit = data.unit || this.altmasters[objIndex].unit;
              this.altmasters[objIndex] = obj;
              this.altmasters = [...this.altmasters];
              if (this.socketDataCounter >= this.altmasters.length
              || data.testresult !== 'OK') {
                this.isTestPassed = true;
                this.altmasters.every((item) => {
                  if (!item.isValid) {
                    this.isTestPassed = false;
                    this.isFail = true;
                    return false;
                  }
                  return true;
                });
              }
            }
          }
        }
      });
      this.socket.on('update_torque', (data) => {
        if (data.linename === this.linename) {
          if (data.status === 'disconnected') {
            console.log('DC tool Disconnected!!!');
            return;
          }
          if (data.status === 'connected') {
            console.log('DC tool connected!!!');
            return;
          }
          if (this.torqueMasterDataArr[data.gunname]) {
            const { noOfScrew } = this.torqueMasterDataArr[data.gunname];
            if (this.batteryPackBarCode && noOfScrew
            < this.torqueMasterDataArr[data.gunname].totalnooftorque) {
              const {
                maxtorque, mintorque, parametername,
              } = this.torqueMasterDataArr[data.gunname].torque;
              const torqueKey = parametername.concat('', noOfScrew);
              const obj = {
                ...this.cellScanningPlanDetails,
                linename: this.linename,
                machinename: this.machinename,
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
                barcode: this.batteryPackBarCode,
                packbarcode: this.packbarcode,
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
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('altTesting', ['loading', 'altMasters', 'planning', 'altImages', 'torque',
      'previousMachineStatus']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'sendBarcodeScanEvent', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('altTesting', ['fetchALTMasters', 'saveALTTestingRecordsData',
      'fetchInProgressPlanList',
      'fetchALTImagesLink', 'getImage', 'fetchTorqueData',
      'saveBulkRecords', 'checkPreviousMachineStatus', 'fetchBarcodeDefination']),
    async verifyBarcode() {
      if (!this.batteryPackBarCode) {
        return;
      }
      this.startTime = new Date().valueOf();
      this.model = '';
      this.customer = '';
      this.packbarcode = '';
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      this.imageList = [];
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode: this.batteryPackBarCode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          // OK or BYPASS
          const customer = this.previousMachineStatus.customer || this.plan.customer;
          this.packbarcodeSize = await this.fetchBarcodeDefination(customer);
          const packbarcode = this.getPackBarcode(this.batteryPackBarCode);
          const result = await this.getCellScanningBarcodeData(
            {
              elementName: 'barcodedata', key: 'packbarcode', barcode: +packbarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
            },
          );
          if (!result) {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Pack is not processed on cell scanning',
            });
          } else {
            this.cellScanningPlanDetails = result;
            this.model = this.cellScanningPlanDetails.model;
            this.packbarcode = this.cellScanningPlanDetails.packbarcodestring;
            this.customer = this.cellScanningPlanDetails.customername;
            this.getALTMaster(this.model);
          }
        } else {
          this.isPreviousMachineOk = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: `Pack is invalid in previous machine ${previousmachinename}`,
          });
        }
      } else {
        const customer = this.plan.customer || '';
        this.packbarcodeSize = await this.fetchBarcodeDefination(customer);
        const packbarcode = this.getPackBarcode(this.batteryPackBarCode);
        const result = await this.getCellScanningBarcodeData(
          {
            elementName: 'barcodedata', key: 'packbarcode', barcode: +packbarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
          },
        );
        if (!result) {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Pack is not processed on cell scanning',
          });
        } else {
          this.cellScanningPlanDetails = result;
          this.model = this.cellScanningPlanDetails.model;
          this.customer = this.cellScanningPlanDetails.customername;
          this.cellScanningPlanDetails.machinename = this.machinename;
          this.getALTMaster(this.model);
        }
      }
    },
    async saveAllTorqueData() {
      if (this.torqueAllData.length) {
        await this.saveBulkRecords({ payload: this.torqueAllData, elementName: 'torquedata' });
      }
      if (this.torqueNotOKAllData.length) {
        await this.saveBulkRecords({ payload: this.torqueNotOKAllData, elementName: 'torquedata' });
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
    getPackBarcode(batteryPackBarCode = '') {
      const size = -this.packbarcodeSize || -6;
      return batteryPackBarCode.slice(size);
    },
    async saveData(isPassed) {
      if (this.validateAllTorque()) {
        this.endTime = new Date().valueOf();
        const duration = this.endTime - this.startTime;
        // Print ALT result
        this.printData();
        await this.saveAllTorqueData();
        const payloadList = [];
        this.altmasters.forEach((item) => {
          if (item.isValid !== undefined) {
            payloadList.push({
              ...this.cellScanningPlanDetails,
              starttime: this.startTime,
              endtime: this.endTime,
              duration,
              planid: this.plan.planid,
              lineplanid: this.plan.lineplanid,
              machinename: this.plan.machinename,
              assetid: this.plan.assetid,
              linename: this.plan.linename,
              batterypackbarcode: this.batteryPackBarCode,
              packbarcode: this.packbarcode,
              parametername: item.parametername,
              parametervalue: item.physicalValue,
              expectedvaluerange: item.expectedvaluerange,
              minvalue: item.minvalue,
              maxvalue: item.maxvalue,
              unit: item.unit,
              status: item.isValid ? 'OK' : 'NG',
              qualityresult: isPassed ? 'OK' : 'NOTOK',
              alttestresult: isPassed ? 'ALT Test Passed' : 'ALT Test Failed',
              timestamp: new Date().getTime(),
              parameterdescription: item.parameterdescription,
              operatorname: this.selectedOperator.operatorname,
              operatorcode: this.selectedOperator.operatorcode,
            });
          }
        });
        const response = await this.saveALTTestingRecordsData({ payload: payloadList });
        if (response) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully data update',
          });
          this.torqueMasterDataArr = {};
          this.batteryPackBarCode = '';
          this.isTestPassed = null;
          this.isFail = false;
          this.socketDataCounter = 0;
          this.altmasters = [];
          this.imageList = [];
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: response.error,
          });
        }
      }
    },
    async getALTMaster(model) {
      await this.fetchALTMasters({ model });
      this.altmasters = [];
      this.torqueAllData = [];
      this.torqueNotOKAllData = [];
      this.torqueMasterDataArr = {};
      this.noOfScrew = 0;
      this.altmasters = await this.setALTMaster(this.altMasters);
      this.getModuleTorque(model);
    },
    printData() {
      this.altmasters.forEach((obj) => {
        if (obj.parametername === 'Coolant Test' && obj.physicalValue) {
          this.coolantTestValue = `${obj.physicalValue} ${obj.unit}`;
        } else if (obj.parametername === 'Body Test' && obj.physicalValue) {
          this.bodyTestValue = `${obj.physicalValue} ${obj.unit}`;
        }
      });
      const current = new Date();
      this.currentDate = `${(current.getDate()) > 9 ? '' : '0'}${current.getDate()}-${(current.getMonth() + 1) > 9 ? '' : '0'}${current.getMonth() + 1}-${current.getFullYear()}`;
      this.currentTime = `${(current.getHours()) > 9 ? '' : '0'}${current.getHours()}:${(current.getMinutes()) > 9 ? '' : '0'}${current.getMinutes()}:${(current.getSeconds()) > 9 ? '' : '0'}${current.getSeconds()}`;
      setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 100);
    },
    startTest() {
    },
    async refreshData() {
      this.isLoad = true;
      await this.fetchALTImagesLink(this.batteryPackBarCode);
      const sops = [];
      if (this.altImages.length) {
        await Promise.all(this.altImages.map(async (d) => {
          const result = await this.getImage(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
          };
          sops.push(obj);
        }));
      }
      this.imageList = sops;
      if (this.imageList) {
        this.isLoad = false;
      }
    },
    setALTMaster(altmasterdata) {
      const altMasterData = [];
      altmasterdata.forEach((altItem) => {
        const altItemData = altItem;
        altItemData.expectedvaluerange = `${altItem.minvalue} ~ ${altItem.maxvalue}`;
        altMasterData.push(altItemData);
      });
      return altMasterData;
    },
    async getModuleTorque(model) {
      await this.fetchTorqueData({ machinename: this.machinename, model });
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
      const payload = {
        linename: this.linename,
        machinename: this.machinename,
        model: this.model,
      };
      await this.sendBarcodeScanEvent({ socketEventName: 'scannedbarcode', payload });
    },
    getStatus(status) {
      if (status === 'connected') {
        return 'connected';
      }
      return 'disconnected';
    },
  },
};
</script>
<style>
  .tablestyle {
    width:310px; height: 155px;
  }
  .alttestlabel {
    font-size: 12px !important; font-weight: bold; color: #000;
  }
  .tablestyle tr {
    height: 30px !important;
  }
  .connected {
    color: green;
  }
  .disconnected {
    color: red;
  }
</style>
