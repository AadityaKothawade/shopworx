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
              <v-col cols="12" md="12" sm="12">
                <span><strong>{{ $t('moduleBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model.trim="modulebarcode"
                @change="verifyBarcode()">
                </v-text-field>
                <span class="text-wrap"><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
                <span class="text-wrap"><strong>{{ $t('packbarcode') }}</strong></span>
                <pre><strong>{{ previousMachineStatus.packbarcode }}</strong></pre>
                <span class="text-wrap"><strong>{{ $t('vMin') }}</strong></span>
                <pre><strong>{{ voltageMin }}</strong></pre>
                <span class="text-wrap"><strong>{{ $t('iMin') }}</strong></span>
                <pre><strong>{{ irMin }}</strong></pre>
              </v-col>
            </v-row>
            <v-row>
              <v-img max-height="120" max-width="200" class="mb-5"
                :src="sopList.url"></v-img>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8"
          v-show="Object.keys( selectedModuleItem ).length != 0">
            <v-row class="ml-4 mr-4 mt-4">
              <menu-button :items="moduleList" :selectedItem="selectedModuleItem">
              </menu-button>
            </v-row>
            <v-row class="ml-4 mr-4">
              <CellScanningTable :selectedModule="selectedModuleItem"
              :rowNo="selectedModuleItem.vircheckpoint"
              :cellData="moduleCheckPointdata"
              :onValueChange="handleVoltage"></CellScanningTable>
              <v-divider></v-divider>
            </v-row>
            <v-row>
              <v-btn class="ml-2 mt-5 mb-5" color="secondary"
              :disabled="disabledSaveButton" @click="saveData">{{ $t('save') }}</v-btn>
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
  </v-flex>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

import { getStartDate } from '@shopworx/services/util/date.service';
import socketioclient from 'socket.io-client';
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import CellScanningTable from './VoltageIRTestingTable.vue';
import ConstantString from '../constant/ConstantString';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'voltageIRTesting',
  components: {
    MenuButton,
    CellScanningTable,
    Dialog,
  },
  data() {
    return {
      model: '',
      moduleData: [],
      moduleCheckPointdata: [],
      moduleList: [],
      selectedModuleItem: {},
      modulebarcode: '',
      packbarcode: '',
      isComplete: false,
      disabledSaveButton: true,
      changeValueIndex: null,
      plan: {},
      dialog: false,
      isConnectedToDevice: false,
      dayThreshold: 10,
      checkPointRange: {},
      sopList: {},
      isLoad: false,
      voltageFirst: 0,
      voltageMin: 0,
      irMin: 0,
    };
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
      this.socket.on('update_virtesting', (data) => {
        if (data.linename === this.linename && data.machinename === this.machinename) {
          if (data.status === 'disconnected') {
            this.isConnectedToDevice = false;
            console.log('Please check the V/IR Tester device connected to system or not!!!');
            return;
          }
          this.isConnectedToDevice = true;
          if (this.modulebarcode && (!this.isComplete || this.changeValueIndex !== null)) {
            let voltageStatus = ConstantString.OK;
            // if (this.voltageIRList.length) {
            //   voltageStatus = this.checkVoltageAndIR(this.moduleCheckPointdata, data);
            // } else {
            //   // eslint-disable-next-line
            //   voltageStatus = this.checkVoltageAndIR(this.moduleCheckPointdata, data);
            // }
            voltageStatus = this.checkVoltageAndIR(this.moduleCheckPointdata, data);
            const today = new Date();
            let month = today.getMonth() + 1;
            month = month < 10 ? `0${month}` : month;
            let date = today.getDate();
            date = date < 10 ? `0${date}` : date;
            const dateStr = `${today.getFullYear()}-${month}-${date} `;
            const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
            let voltDiff = 0;
            let resisDiff = 0;
            let minresistance = 0;
            let maxresistance = 0;
            // let minvoltage = 0;
            let maxvoltage = 0;
            // let voltageStatus = ConstantString.NOTOK;
            if (this.moduleCheckPointdata.length === 0) {
              // All station checkpoint
              // const moduleData = this.selectedModuleItem;
              // minvoltage = moduleData.virminvoltage;
              /**
              voltDiff = moduleData.virmaxvoltage - moduleData.virminvoltage;
              resisDiff = moduleData.maxresistance - moduleData.minresistance;
              minresistance = moduleData.minresistance - voltDiff;
              maxresistance = moduleData.maxresistance + voltDiff;
              minvoltage = moduleData.virminvoltage - voltDiff;
              maxvoltage = moduleData.virmaxvoltage + voltDiff;
               */
              // voltageStatus = (data.voltage >= moduleData.virminvoltage)
              //   ? ConstantString.OK : ConstantString.NOTOK;
            } else {
              // individual checkpoint
              voltDiff = this.checkPointRange.maxvoltage - this.checkPointRange.minvoltage;
              resisDiff = this.checkPointRange.maxresistance - this.checkPointRange.minresistance;
              minresistance = this.checkPointRange.minresistance - voltDiff;
              maxresistance = this.checkPointRange.maxresistance + voltDiff;
              // minvoltage = this.checkPointRange.minvoltage - voltDiff;
              maxvoltage = this.checkPointRange.maxvoltage + voltDiff;
              // voltageStatus = (data.voltage >= minvoltage
              //   && data.voltage < maxvoltage && data.resistance >= minresistance
              //   && data.resistance < maxresistance)
              //   ? ConstantString.OK : ConstantString.NOTOK;
            }
            const tempCheckPointData = {
              planid: this.plan.planid,
              lineplanid: this.plan.lineplanid,
              customer: this.cellScanningBarcodeData.customer,
              model: this.cellScanningBarcodeData.model,
              variant: this.cellScanningBarcodeData.variant,
              machinename: this.plan.machinename,
              assetid: this.plan.assetid,
              linename: this.plan.linename,
              packbarcode: this.previousMachineStatus.packbarcode,
              modulebarcode: this.modulebarcode,
              status: voltageStatus,
              voltage: data.voltage,
              resistance: data.resistance,
              minvoltage: this.voltageMin,
              minIr: this.irMin,
              // minvoltage: minvoltage + voltDiff,
              maxvoltage: maxvoltage - voltDiff,
              minresistance: minresistance + resisDiff,
              maxresistance: maxresistance - resisDiff,
              datetime: dateStr + timeStr,
              checkpointnumber: this.moduleCheckPointdata.length + 1,
              modulename: this.selectedModuleItem.modulename,
              moduleorder: this.selectedModuleItem.moduleorder,
              operatorname: this.selectedOperator.operatorname,
              operatorcode: this.selectedOperator.operatorcode,
              checkpointtime: new Date().valueOf(),
            };
            if (this.changeValueIndex !== null) {
              this.moduleCheckPointdata[this.changeValueIndex] = tempCheckPointData;
              this.moduleCheckPointdata = [...this.moduleCheckPointdata];
              this.changeValueIndex = null;
            } else {
              this.moduleCheckPointdata.push(tempCheckPointData);
            }
          } else if (this.isComplete && !this.disabledSaveButton) {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Please save checkpoint data',
            });
          } else {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Please scan another module barcode',
            });
          }
          if (this.selectedModuleItem.vircheckpoint === this.moduleCheckPointdata.length) {
            this.isComplete = true;
            this.disabledSaveButton = false;
          }
        }
      });
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('voltageIRTesting', ['loading', 'packCheckPoint', 'moduleBarCode', 'voltageIRList', 'modulecellmaster',
      'planning', 'moduleStatusList', 'previousMachineStatus', 'sopImages', 'sopImages', 'voltageIrConfig']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('voltageIRTesting', ['fetchPackCheckPoint', 'fetchModulecellmaster', 'saveAllCheckPointData',
      'fetchModuleBarcode', 'fetchInProgressPlanList', 'fetchAllModules', 'fetchVoltageIR', 'fetchVoltageIrConfig',
      'checkPreviousMachineStatus', 'fetchModuleGear', 'fetchGearRangeMaster', 'saveBulkRecords', 'fetchSOPLink', 'getImage']),
    getData(modulename) {
      this.moduleList = [];
      // this.packCheckPoint.forEach((element, i) => {
      //   this.moduleList.push({
      //     ...{ index: i },
      //     ...element,
      //   });
      // });
      this.moduleList = [...this.modulecellmaster];
      const selectModule = this.moduleList.find(
        (module) => module.modulename === modulename,
      );
      if (selectModule !== undefined) {
        this.moduleCheckPointdata = [];
        this.isComplete = false;
        this.selectedModuleItem = selectModule;
      }
    },
    async verifyBarcode() {
      if (!this.modulebarcode) {
        return;
      }
      this.voltageMin = 0;
      this.irMin = 0;
      this.model = '';
      this.startTime = new Date().valueOf();
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode: this.modulebarcode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          await this.fetchVoltageIR(this.previousMachineStatus.packbarcode);
          this.fetchSOPImages({
            machinename: this.machinename,
            model: this.previousMachineStatus.model,
          });
          const gearDetails = await this.fetchModuleGear(this.modulebarcode);
          if (this.voltageIRList.length) {
            // eslint-disable-next-line
            for (const item of this.voltageIRList) {
              if (this.voltageMin === 0) {
                this.voltageMin = item.minvoltage;
              }
              if (this.irMin === 0) {
                this.irMin = item.minIr;
              }
              if (item.minvoltage !== 0) {
                this.voltageMin = Math.min(this.voltageMin, item.minvoltage);
              }
              if (item.minIr !== 0) {
                this.irMin = Math.min(this.irMin, item.minIr);
              }
            }
          }
          this.cellScanningBarcodeData = gearDetails;
          this.checkPointRange = {};
          await this.fetchVoltageIrConfig(gearDetails.customer);
          this.checkPointRange = await this.fetchGearRangeMaster({
            customer: gearDetails.customer, gear: gearDetails.gear,
          });
          this.model = this.previousMachineStatus.model;
          await this.fetchPackCheckPoint({
            linename: this.previousMachineStatus.linename,
            customer: this.previousMachineStatus.customer,
            model: this.previousMachineStatus.model,
            modulename: gearDetails.modulename,
          });
          await this.fetchModulecellmaster({
            linename: this.previousMachineStatus.linename,
            customer: this.previousMachineStatus.customer,
            variant: this.previousMachineStatus.variant,
          });
          this.getData(gearDetails.modulename);
        } else {
          this.isPreviousMachineOk = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: `Module barcode is invalid or process before ${this.dayThreshold} days in previous machine ${previousmachinename}`,
          });
        }
      } else {
        console.log('Previous Station not defined in master');
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please define previous machine details in machine master',
        });
      }
    },
    async saveData() {
      if (this.isComplete) {
        let isAllStatusOK = true;
        let isQualityResult = 'OK';
        for (let i = 0; i < this.moduleCheckPointdata.length; i += 1) {
          if (this.moduleCheckPointdata[i].status !== 'OK') {
            isAllStatusOK = false;
            break;
          }
        }
        if (!isAllStatusOK) {
          isQualityResult = 'NOTOK';
          if (await this.$root.$confirm.open(
            'Alert',
            'Are you sure you want to save checkpoint data',
          )) {
            this.disabledSaveButton = true;
            this.modulebarcode = '';
          }
        } else {
          this.disabledSaveButton = true;
          this.modulebarcode = '';
        }
        let payload = [];
        payload = this.moduleCheckPointdata;
        this.endTime = new Date().valueOf();
        const duration = this.endTime - this.startTime;
        payload.starttime = this.startTime;
        payload.endtime = this.endTime;
        payload.duration = duration;
        await this.saveModuleResult(isQualityResult);
        const response = await this.saveAllCheckPointData(payload);
        if (response) {
          this.moduleCheckPointdata = [];
          this.selectedModuleItem = {};
          this.packbarcode = '';
          this.setAlert({
            show: true,
            type: 'success',
            message: 'Successfully data saved',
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
    async saveModuleResult(qualityresult) {
      const payload = [{
        model: this.cellScanningBarcodeData.model,
        variant: this.cellScanningBarcodeData.variant,
        customer: this.cellScanningBarcodeData.customer,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        qualityresult,
        machinename: this.plan.machinename,
        packbarcode: this.previousMachineStatus.packbarcode,
        modulebarcode: this.modulebarcode,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      }];
      const response = await this.saveBulkRecords({ payload, elementName: 'voltageresistance' });
      if (response) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'Successfully data saved',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: response.error,
        });
      }
    },
    async fetchSOPImages(payload) {
      this.sopList = {};
      await this.fetchSOPLink(payload);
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
      if (sops.length) {
        [this.sopList] = sops;
      }
    },
    async getModule() {
      await this.fetchModuleBarcode(this.modulebarcode);
      if (!this.moduleBarCode.packbarcode) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Module not processed in previous Machine',
        });
        return;
      }
      await this.fetchPackCheckPoint({
        linename: this.moduleBarCode.linename,
        customer: this.moduleBarCode.customer,
        variant: this.moduleBarCode.variant,
      });
      await this.fetchModulecellmaster({
        linename: this.moduleBarCode.linename,
        customer: this.moduleBarCode.customer,
        variant: this.moduleBarCode.variant,
      });
      // TODO check previous station battery type and running battery pack
      if (this.packbarcode === '') {
        this.packbarcode = this.moduleBarCode.packbarcode;
        await this.fetchAllModules({
          siteid: this.moduleBarCode.siteId,
          packbarcodeVal: this.moduleBarCode.packbarcode,
        });
        const invalidModuleList = [];
        this.packCheckPoint.forEach((module) => {
          this.moduleStatusList.forEach((_module) => {
            if (module.modulename === _module.modulename
            && _module.status === 'inProgress') {
              invalidModuleList.push(module.modulename);
            }
          });
        });
        if (invalidModuleList.length !== 0) {
          let errorMessage = '';
          if (invalidModuleList.length === 1) {
            errorMessage = `${invalidModuleList} is invalid module`;
          } else {
            errorMessage = `${invalidModuleList} are invalid modules`;
          }
          this.setAlert({
            show: true,
            type: 'error',
            message: errorMessage,
          });
        }
      }
      if (this.packbarcode !== this.moduleBarCode.packbarcode) {
        console.log('Pack barcode is not same as previous');
      }
      this.getData();
    },
    async handleVoltage(index) {
      this.changeValueIndex = index;
    },
    getFromDate() {
      const today = new Date();
      let dateFrom = today.setDate(today.getDate() - this.dayThreshold);
      dateFrom = new Date(dateFrom);
      let month = dateFrom.getMonth() + 1;
      month = month < 10 ? `0${month}` : month;
      let date = dateFrom.getDate();
      date = date < 10 ? `0${date}` : date;
      return +`${today.getFullYear()}${month}${date}`;
    },
    checkVoltageAndIR(moduleData, socketData) {
      let voltageStatus = ConstantString.OK;
      const voltageDiff = (this.voltageIrConfig && this.voltageIrConfig.voltagediff)
        ? this.voltageIrConfig.voltagediff : 0.007;
      const resistanceDiff = (this.voltageIrConfig && this.voltageIrConfig.resistancediff)
        ? this.voltageIrConfig.resistancediff : 0.9;
      if (moduleData.length > 0) {
        if (moduleData.length === 1 && this.voltageIRList.length === 0) {
          this.voltageMin = socketData.voltage;
          this.irMin = socketData.resistance;
        } else {
          if (((this.voltageMin - socketData.voltage) > voltageDiff)
            || ((socketData.voltage - this.voltageMin) > voltageDiff)) {
            voltageStatus = ConstantString.NOTOK;
          } else if ((this.voltageMin - socketData.voltage) > 0
            && (this.voltageMin > socketData.voltage)) {
            this.voltageMin = socketData.voltage;
          }
          if (((this.irMin - socketData.resistance) > resistanceDiff)
            || ((socketData.resistance - this.irMin) > resistanceDiff)) {
            voltageStatus = ConstantString.NOTOK;
          } else if ((this.irMin - socketData.resistance) > 0
            && (this.irMin > socketData.resistance)) {
            this.irMin = socketData.resistance;
          }
        }
      }
      return voltageStatus;
    },
  },
};
</script>
