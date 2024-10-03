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
                <span><strong>{{ $t('trayBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense
                v-model.trim="traybarcode" @change="getTrayDetails()">
                </v-text-field>
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3" :disabled="!isTrayOK"
                outlined dense v-model.trim="packbarcode" @change="verifyBarcode()">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col style="width:100%">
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
                <v-card class="pa-1 mt-2" v-if="packbarcode && childPartData.length !== 0">
                  <v-card-title>
                    <h3>{{$t('childPart')}}</h3>
                    </v-card-title>
                  <v-divider></v-divider>
                    <v-col class="pa-0" v-if="childPartData.length !== 0" cols="12" md="12" sm="12">
                      <v-col class="pa-1" v-for="(item, key) in childPartData" v-bind:key="key">
                      <ChildPart :title="$t('childPart')"
                      :item="item"></ChildPart>
                      </v-col>
                    </v-col>
                </v-card>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="sopList"></Sop>
                <v-row class="ma-4">
                <v-btn class="text-none ml-4" color="secondary"
                :disabled="!isPreviousStaionOK"
                @click="saveData">
                  {{ $t('save') }}
                </v-btn>
                </v-row>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
      <div id="print" class="d-none d-print-block">
        <table v-if="plan.customer==='MG'">
          <tr>
            <td>
              <Barcode :value="batterypackDetails.batterypackbarcode"
              :format="barcodeOptions.format"
              :lineColor="barcodeOptions.lineColor"
              :background="barcodeOptions.background"
              :fontOptions="barcodeOptions.fontOptions"
              :height="barcodeOptions.height"
              :fontSize="barcodeOptions.fontSize">
            </Barcode>
            </td>
          </tr>
        </table>
        <table v-if="plan.customer!=='MG'">
          <tr>
            <td>
              <qr-code :text="batterypackDetails.batterypackbarcode"
                :size="qrcodeOptions.size"
                :color="qrcodeOptions.color"
                :bg-color="qrcodeOptions.bgColor"
                :error-level="qrcodeOptions.errorLevel">
              </qr-code>
            </td>
            <!-- Second Column with Four Rows -->
            <td style="margin-left:10px;font-size: 16px !important;">
              <table>
                <tr>
                <td style="font-weight:bold">
                  Vendor Name: {{batterypackDetails.vendorname}}
                </td>
                </tr>
                <tr>
                <td style="font-weight:bold">
                  Part Description: {{batterypackDetails.description}}
                </td>
                </tr>
                <tr>
                <td style="font-weight:bold">
                  Pack for {{batterypackDetails.packfor}}
                </td>
                </tr>
                <tr>
                <td style="font-weight:bold">
                  {{batterypackDetails.batterypackbarcode}}
                </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </div>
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
import { getStartDate } from '@shopworx/services/util/date.service';
import Printd from 'printd';
import Barcode from 'vue-barcode';
import socketioclient from 'socket.io-client';
import ChildPart from './ChildPart.vue';
import Torqueing from './Torqueing.vue';
import Sop from '../../../../ui-components/widgets/sop/Sop.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    ChildPart,
    Torqueing,
    Sop,
    Dialog,
    Barcode,
  },
  data() {
    return {
      model: '',
      customer: '',
      traybarcode: '',
      isTrayOK: false,
      isPreviousStaionOK: false,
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
        height: 80,
        width: 1,
        fontSize: 30,
        displayValue: true,
        background: '#fff',
        lineColor: '#000',
        fontOptions: 'bold',
      },
      machinename: '',
      packbarcode: '',
      batterypackbarcode: '',
      batterypackDetails: {
        batterypackbarcode: '',
      },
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
      sopList: [],
      plan: {},
      dialog: false,
      totalScrews: 0,
      tableStyle: `
      .br {
        float: left;
      }
      .qr {
        float: left;
        padding-left: 10px;
        padding-top: 10px;
      }`,
    };
  },
  mounted() {
    this.print = new Printd();
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.fetchYearmaster();
    await this.fetchMonthMaster();
    await this.fetchDayMaster();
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
      this.socket.on('update_torque', (data) => {
        if (data.linename === this.linename) {
          if (data.status === 'disconnected') {
            console.log('DC Tool Disconnected!!!');
            return;
          }
          if (this.torqueMasterDataArr[data.gunname]) {
            const { noOfScrew } = this.torqueMasterDataArr[data.gunname];
            if (this.packbarcode && noOfScrew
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
                barcode: this.packbarcode,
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
    ...mapState('calendar', ['businessTime']),
    ...mapState('batteryPackAssembly', ['loading', 'planning', 'childpart', 'torque', 'sopImages', 'previousMachineStatus',
      'barcodeDefination', 'batteryPackMaster', 'latestBatteryPackBarcode',
      'yearMaster', 'monthMaster', 'dayMaster', 'trayDetails']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'sendBarcodeScanEvent', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('batteryPackAssembly', ['setLoading']),
    ...mapActions('batteryPackAssembly', ['fetchInProgressPlanList', 'fetchChildPartData',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'saveBulkRecords',
      'fetchSOPLink', 'getImage', 'fetchBatteryPackMaster', 'checkPreviousMachineStatus',
      'createBatteryPackBarcode', 'fetchLatestBatteryPackBarcode', 'fetchBarcodeDefination', 'updateBarcodeData',
      'fetchYearmaster', 'fetchMonthMaster', 'fetchDayMaster', 'fetchTrayDetails']),
    ...mapActions('calendar', ['getBusinessTime']),
    skipClick() {
    },
    async verifyBarcode() {
      if (!this.packbarcode) {
        return;
      }
      this.model = '';
      this.customer = '';
      this.startTime = new Date().valueOf();
      this.batterypackbarcode = '';
      this.isPreviousStaionOK = false;
      this.batterypackDetails = {
        batterypackbarcode: '',
      };
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode: this.packbarcode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          // OK or BYPASS
          const result = await this.getCellScanningBarcodeData({
            elementName: 'barcodedata', key: 'packbarcode', barcode: +this.packbarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
          });
          if (!result) {
            console.error('Packbarcode not processed in Cell Scanning');
          } else {
            this.isPreviousStaionOK = true;
            this.cellScanningPlanDetails = result;
            this.model = this.cellScanningPlanDetails.model;
            this.customer = this.cellScanningPlanDetails.customername;
            this.cellScanningPlanDetails.machinename = this.machinename;
            this.getModuleTorque();
          }
        } else {
          this.isPreviousStaionOK = false;
          this.setAlert({
            show: true,
            type: 'error',
            message: `Pack is not processed or not ok in previous machine ${previousmachinename}`,
          });
        }
      } else {
        const result = await this.getCellScanningBarcodeData({
          elementName: 'barcodedata', key: 'packbarcode', barcode: +this.packbarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
        });
        if (!result) {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Pack is not processed on cell scanning',
          });
        } else {
          this.isPreviousStaionOK = true;
          this.cellScanningPlanDetails = result;
          this.model = this.cellScanningPlanDetails.model;
          this.customer = this.cellScanningPlanDetails.customername;
          this.cellScanningPlanDetails.machinename = this.machinename;
          this.getModuleTorque();
        }
      }
    },
    async saveChildPart(batterypackbarcode = '') {
      const payload = {
        ...this.cellScanningPlanDetails,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        machinename: this.plan.machinename,
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        batterypackbarcode,
        packbarcode: this.packbarcode,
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
    async saveAllTorqueData(batterypackbarcode = '') {
      if (this.torqueAllData.length) {
        const finalPayload = this.torqueAllData.map((v) => ({ ...v, batterypackbarcode }));
        await this.saveBulkRecords({ payload: finalPayload, elementName: 'torquedata' });
      }
      if (this.torqueNotOKAllData.length) {
        const finalPayload = this.torqueNotOKAllData.map((v) => ({ ...v, batterypackbarcode }));
        await this.saveBulkRecords({ payload: finalPayload, elementName: 'torquedata' });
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
        await this.printData();
        const { batterypackbarcode } = this.batterypackDetails;
        this.endTime = new Date().valueOf();
        const duration = this.endTime - this.startTime;
        await this.saveAllTorqueData(batterypackbarcode);
        await this.saveChildPart(batterypackbarcode);
        // update barcode in tray assembly data
        await this.updateTrayChildPart();
        await this.updateTrayTorqueData();
        const payload = {
          ...this.cellScanningPlanDetails,
          starttime: this.startTime,
          endtime: this.endTime,
          duration,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          qualityresult: 'OK',
          batterypackbarcode,
          packbarcode: this.packbarcode,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        const response = await this.saveBatteryPackAssemblyData(payload);
        this.packbarcode = '';
        this.traybarcode = '';
        this.isTrayOK = false;
        this.torqueData = {};
        this.torqueAllData = [];
        this.torqueNotOKAllData = [];
        this.noOfScrew = 0;
        this.successTorque = 0;
        this.errorTorque = 0;
        this.torqueMasterDataArr = [];
        this.childPartData = [];
        this.isPreviousStaionOK = false;
        if (response) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'CREATED_RECORD',
          });
        } else {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'ERROR_CREATING_RECORD',
          });
        }
      }
    },
    async getModuleTorque() {
      await this.fetchSOPImages(this.cellScanningPlanDetails);
      await this.fetchTorqueData(this.cellScanningPlanDetails);
      await this.fetchChildPartData(this.cellScanningPlanDetails);
      this.childPartMasterData = this.childpart;
      this.childPartData = [];
      this.torqueAllData = [];
      this.torqueNotOKAllData = [];
      await this.childPartMasterData.forEach((element) => {
        this.childPartData.push({
          key: element.childpartname,
          value: '',
        });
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
      const payload = {
        linename: this.linename,
        machinename: this.machinename,
        model: this.model,
      };
      await this.sendBarcodeScanEvent({ socketEventName: 'scannedbarcode', payload });
    },
    async fetchSOPImages(modeldetails) {
      this.isLoad = true;
      await this.fetchSOPLink(modeldetails);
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
    async generateBatteryPackBarcode() {
      await this.getBusinessTime();
      const {
        year, month, day,
      } = this.businessTime;
      const {
        drawingno, drawingversionno, companycode, customer, variant,
      } = this.cellScanningPlanDetails;
      let monthyear = month < 10 ? `0${month}` : month.toString();
      monthyear = monthyear.concat('', year.toString().slice(2, 4));
      const obj = {
        drawingno,
        drawingversionno,
        companycode,
        monthyear,
        variant,
        customer,
        batterypackno: this.packbarcode,
      };
      if (customer === 'MG') {
        obj.traceabilityno = 'AB';
        obj.yearcode = this.yearMaster[year];
        obj.monthcode = this.monthMaster[month];
        // TODO Remove dayVal after MG customer discussion as per Supetu Sir
        const dayVal = day.toString().padStart(2, '0');
        obj.daycode = dayVal || this.dayMaster[day];
      }
      const bKey = 'Battery Pack';
      let finalBatteryPackbarcode = '';
      for (let i = 0; i < this.barcodeDefination[bKey].length; i += 1) {
        const key = this.barcodeDefination[bKey][i];
        const value = obj[key];
        finalBatteryPackbarcode = finalBatteryPackbarcode.concat('', value);
      }
      const barcodePayload = {
        ...this.cellScanningPlanDetails,
        linename: this.linename,
        batterypackno: +this.packbarcode,
        packbarcode: this.packbarcode,
        batterypackbarcode: finalBatteryPackbarcode,
        vendorname: this.cellScanningPlanDetails.vendorname,
        packfor: this.cellScanningPlanDetails.customercode,
        description: 'Battery',
        assetid: this.plan.assetid,
      };
      this.batterypackDetails = barcodePayload;
      await this.createBatteryPackBarcode(barcodePayload);
      await this.updateBarcodeData({
        payload: { batterypackbarcode: finalBatteryPackbarcode },
        packbarcodestring: this.packbarcode,
      });
      setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 100);
    },
    async getTrayDetails() {
      if (!this.traybarcode) {
        return;
      }
      this.isTrayOK = false;
      await this.fetchTrayDetails({
        traybarcode: this.traybarcode,
        dayThreshold: this.dayThreshold,
      });
      if (this.trayDetails && this.trayDetails.traybarcode && this.trayDetails.traybarcode !== 'NOTOK') {
        this.isTrayOK = true;
        this.verifyBarcode();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Tray barcode not processed on Tray Assembly Station',
        });
      }
    },
    async printData() {
      const customerName = this.customer;
      await this.fetchBarcodeDefination(customerName);
      await this.fetchBatteryPackMaster({ linename: this.linename });
      await this.generateBatteryPackBarcode();
    },
    async updateTrayChildPart() {
      const payload = {
        packbarcode: this.packbarcode,
      };
      try {
        const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
        await this.updatedRecordsByQuery({
          elementName: 'childparts',
          traybarcode: this.trayDetails.traybarcode,
          payload,
          startdate,
        });
      } catch (ex) {
        console.log(`Exception in update Tray torque and child part data ${ex}`);
      }
    },
    async updateTrayTorqueData() {
      const payload = {
        packbarcode: this.packbarcode,
      };
      try {
        const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
        await this.updatedRecordsByQuery({
          elementName: 'torquedata',
          traybarcode: this.trayDetails.traybarcode,
          payload,
          startdate,
        });
      } catch (ex) {
        console.log(`Exception in update Tray torque and child part data ${ex}`);
      }
    },
  },
};
</script>
