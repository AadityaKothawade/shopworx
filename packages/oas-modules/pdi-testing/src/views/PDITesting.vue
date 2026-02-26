<template>
  <div>
    <v-flex>
      <template v-if="loading">
        <v-progress-linear indeterminate></v-progress-linear>
      </template>
      <v-card v-if="!dialog">
        <v-card-text>
          <v-row>
            <v-col cols="3" md="2" sm="4">
              <span><strong>{{ $t('batteryPack') }}</strong></span>
              <v-text-field class="v-text-width mr-3"
              v-model.trim="batterypackbarcode" @change='getBatteryPack($event)'
                outlined dense>
              </v-text-field>
              <span><strong>{{ $t('type') }}</strong></span>
              <pre><strong>{{ model }}</strong></pre>
              <v-btn class="text-none mt-2" color="secondary" @click="startNewCycle()">
                {{ $t('startNewCycle') }}
              </v-btn>
              <div class="mt-4">
                <span><strong>{{ $t('printLabel') }}</strong></span>
              </div>
              <v-btn :disabled="!batterypackbarcode"
              class="text-none mt-2" color="secondary" @click="printData">
                {{ $t('print') }}
              </v-btn>
            </v-col>
            <v-col cols="12" md="10" sm="8" v-if="isNewPack">
              <v-row class="mt-1">
                <menu-button :items="moduleList" :selectedItem="selectedItem"
                  @handleStationClick="handleStationClick"></menu-button>
              </v-row>
              <v-row>
                <CanTest class="pa-1 ma-1"
                v-if="selectedItem._id == 'CAN_TEST'" :canMasterData="canMasterData"
                  :handleFileImport="handleFileImport" :canmasterStatusMap="canmasterStatusMap"
                  :barcode="batterypackbarcode"
                  :saveCANData="saveCANData" :isEnableSave="isEnableSave"></CanTest>
              </v-row>
              <v-row>
                <VisualCheck v-if="selectedItem._id == 'VISUAL_CHECK'"
                  :saveVisualCheck="saveVisualCheck"
                  :indexRef='selectedItem.modulename' :PDIVisualCheckMaster="PDIVisualCheckMaster"
                  :barcode="batterypackbarcode" :isSubmitStatus="isSubmitStatus"></VisualCheck>
              </v-row>
              <v-row>
                <CheckList v-if="selectedItem._id == 'CHECK_LIST'"
                  :saveCheckList="saveCheckList" :key="selectedItem._id"
                  :indexRef='selectedItem.modulename' :PDICheckListMaster="PDICheckListMaster"
                  :barcode="batterypackbarcode"></CheckList>
              </v-row>
              <v-row>
                <NGTracker v-if="selectedItem._id == 'NG_TRACKER'"
                  :indexRef='selectedItem.modulename'
                  :ngTrackers="ngTrackers"
                  :saveNGTracking="saveNGTracking" :barcode="batterypackbarcode"></NGTracker>
              </v-row>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
      <Dialog v-else :title="$t('alert')"
      :message="$t('inProgrssPlanningErrorMessage')" :btnText="$t('okay')"
        :dialog="dialog"></Dialog>
    </v-flex>
    <div v-show="false">
      <v-card>
        <table id="table">
          <tr>
            <td colspan="8">Date : {{ this.dateTime }}</td>
          </tr>
          <tr>
            <td colspan="8">Model : {{ this.modelName }}</td>
          </tr>
          <tr>
            <td colspan="8">PackBarcode : {{ this.batterypackbarcode }}</td>
          </tr>
          <tr>
            <th>{{ $t('srno') }}</th>
            <th>{{ $t('station') }}</th>
            <th>{{ $t('checkPoint') }}</th>
            <th>{{ $t('specification') }}</th>
            <th>{{ $t('checkingMethod') }}</th>
            <th>{{ $t('okng') }}</th>
            <th>{{ $t('ngRemark') }}</th>
            <th>{{ $t('reworkRemark') }}</th>
          </tr>
          <tr v-for="(item) in printCheckListData" :key="item._id">
            <td>{{ item.sequence }}</td>
            <td>{{ item.machinename }}</td>
            <td>{{ item.parametername }}</td>
            <td>{{ item.parameterdescription }}</td>
            <td>{{ item.checkingmethod }}</td>
            <td>{{ item.status }}</td>
            <td></td>
            <td></td>
          </tr>
        </table>
      </v-card>
    </div>
  </div>
</template>

<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

import { getStartDate } from '@shopworx/services/util/date.service';
import Printd from 'printd';
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import CanTest from './CanTesting.vue';
import VisualCheck from './VisualCheck.vue';
import CheckList from './CheckList.vue';
import NGTracker from './NGTracker.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'pdi-testing',
  components: {
    CheckList,
    MenuButton,
    VisualCheck,
    NGTracker,
    CanTest,
    Dialog,
  },
  data() {
    return {
      model: '',
      linename: null,
      batterypackbarcode: '',
      canMasterData: {},
      canmasterStatusMap: {},
      PDICanMaster: [],
      PDICheckListMaster: [],
      PDIVisualCheckMaster: [],
      assetid: null,
      canResultObj: {},
      finalCANResult: '',
      isEnableSave: false,
      ngTrackers: [{
        issueDescription: '',
        action: '',
        status: false,
      }],
      moduleList: [
        {
          _id: 'CAN_TEST',
          modulename: 'CAN Test',
        },
        {
          _id: 'VISUAL_CHECK',
          modulename: 'Visual Check',
        },
        {
          _id: 'NG_TRACKER',
          modulename: 'NG Tracker',
        },
      ],
      selectedItem: {},
      plan: {},
      dialog: false,
      printCheckListData: [],
      modelName: '',
      dateTime: '',
      isNewPack: false,
      isSubmitStatus: false,
      tableStyle: `
      table {
        width: 100%;
        border-collapse: collapse;
      }

      td, th {
        text-align: left;
        padding: 8px;
        border: 1px solid black;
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
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('pdiTesting', ['loading', 'pdiCanMaster', 'pdiCheckListMaster', 'pdiVisualCheckMaster',
      'fileData', 'planning', 'pdiPrintSequenceMaster', 'pdiPrintElementMaster', 'previousMachineStatus']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapActions('pdiTesting', ['fetchPdiCanMasters', 'fetchPdiCheckMasters',
      'savePDICheckMaster', 'savePdiNGTrackingMasters',
      'postFileData', 'savePDICanRecordsData', 'fetchInProgressPlanList', 'fetchPdiPrintMaster',
      'fetchPdiPrintingData', 'saveBulkRecords', 'checkPreviousMachineStatus', 'checkBarcodeAlreadyProcessed',
      'fetchBarcodeDefination']),
    ...mapMutations('helper', ['setAlert']),
    async fetchMaster(model) {
      await this.fetchPdiCanMasters({ machinename: this.machinename, model });
      await this.fetchPdiCheckMasters({ machinename: this.machinename, model });
      this.resetCheckList();
      this.resetVisualCheck();
      this.PDICanMaster = this.pdiCanMaster;
      this.canMasterData = await this.setCanMasterData(this.pdiCanMaster);
      [this.selectedItem] = this.moduleList;
    },
    handleStationClick(item) {
      this.selectedItem = item;
    },
    getBatteryPack() {
      if (!this.batterypackbarcode) {
        return;
      }
      this.checkAlreadyProcessed();
    },
    convertCSVtoJSON(input, uploadedFile, selectedCanId) {
      if (selectedCanId === 'PS') {
        const allLines = input.split('\n');
        // considered data from 4th row for pyroswitch
        const lines = allLines.slice(3);
        const header = lines[0].split(',');
        const output = lines.slice(1).map((line) => {
          const fields = line.split(',');
          return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
        });
        this.validateAndUploadFileData(output, uploadedFile, selectedCanId, true);
      } else {
        // This field is used for getting header on the defined row in CSV
        const startRowInCSV = 0;
        const allLines = input.split('\n');
        const lines = allLines.slice(startRowInCSV);
        const header = lines[0].split(',');
        const output = lines.slice(1).map((line) => {
          const fields = line.split(',');
          return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
        });
        this.validateAndUploadFileData(output, uploadedFile, selectedCanId);
      }
    },
    handleFileImport(uploadedFile, selectedCanId) {
      const file = uploadedFile.target.files[0];
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = (e) => this.convertCSVtoJSON(
        e.target.result,
        uploadedFile,
        selectedCanId,
      );
    },
    async saveVisualCheck(status) {
      const now = new Date().getTime();
      if (this.finalCANResult) {
        this.isSubmitStatus = true;
        const payload = [];
        this.PDIVisualCheckMaster.forEach((value) => {
          let statusVal = value.remark;
          if (value.inputtype && value.inputtype.toLowerCase() === 'radio') {
            statusVal = value.remark ? 'OK' : 'NG';
          }
          payload.push({
            customer: this.previousMachineStatus.customer,
            model: this.previousMachineStatus.model,
            variant: this.previousMachineStatus.variant,
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            machinename: this.plan.machinename,
            assetid: this.plan.assetid,
            linename: this.plan.linename,
            status: statusVal,
            batterypackbarcode: this.batterypackbarcode,
            visualcheckimage: value.standards,
            standards: value.standards,
            parameterdetails: value.specification,
            parametername: value.parameter,
            parameterdescription: value.specification,
            remark: value.remark,
            inputtype: value.inputtype,
            group: value.group,
            operatorname: this.selectedOperator.operatorname,
            operatorcode: this.selectedOperator.operatorcode,
          });
        });
        this.endTime = new Date().valueOf();
        const duration = this.endTime - this.startTime;
        const canResultObj = [{
          starttime: this.startTime,
          endtime: this.endTime,
          duration,
          customer: this.previousMachineStatus.customer,
          model: this.previousMachineStatus.model,
          variant: this.previousMachineStatus.variant,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          machinename: this.plan.machinename,
          linename: this.plan.linename,
          assetid: this.plan.assetid,
          batterypackbarcode: this.batterypackbarcode,
          qualityresult: status ? 'OK' : 'NOTOK',
          timestamp: now,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        }];
        this.visualCheckListParam = payload;
        await this.saveCANResult(canResultObj);
        const apiStatus = await this.savePDICheckMaster({ payload });
        if (apiStatus) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'CREATED_RECORD',
          });
        }
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Invalid CAN',
        });
      }
    },
    resetVisualCheck() {
      this.PDIVisualCheckMaster = [];
      this.pdiVisualCheckMaster.forEach((value, index) => {
        if (!this.assetid) {
          this.assetid = value.assetid;
        }
        // eslint-disable-next-line no-param-reassign
        value.remark = false;
        if (value.inputtype === 'Radio') {
          // eslint-disable-next-line no-param-reassign
          value.remark = true;
        } else {
          // eslint-disable-next-line no-param-reassign
          value.remark = '';
        }
        this.PDIVisualCheckMaster.push({
          ...{
            remark: '',
            index,
          },
          ...value,
        });
      });
    },
    resetCheckList() {
      this.PDICheckListMaster = [];
      this.pdiCheckListMaster.forEach((value, index) => {
        if (!this.assetid) {
          this.assetid = value.assetid;
        }
        this.PDICheckListMaster.push({
          ...value,
          ...{
            status: '',
            index,
          },
        });
      });
    },
    async saveCheckList() {
      const payload = [];
      this.PDICheckListMaster.forEach((value) => {
        payload.push({
          customer: this.previousMachineStatus.customer,
          model: this.previousMachineStatus.model,
          variant: this.previousMachineStatus.variant,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          batterypackbarcode: this.batterypackbarcode,
          specifications: value.specification,
          parameternname: value.parameter,
          status: value.status,
          checkLogMethod: value.standards,
          inputtype: value.inputtype,
          group: value.group,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        });
      });
      const apiStatus = await this.savePDICheckMaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
      }
    },
    async saveNGTracking(ngtrackers) {
      const payload = [];
      ngtrackers.forEach((value) => {
        payload.push({
          ...{
            customer: this.previousMachineStatus.customer,
            model: this.previousMachineStatus.model,
            variant: this.previousMachineStatus.variant,
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            machinename: this.plan.machinename,
            assetid: this.plan.assetid,
            linename: this.plan.linename,
            batterypackbarcode: this.batterypackbarcode,
            operatorname: this.selectedOperator.operatorname,
            operatorcode: this.selectedOperator.operatorcode,
          },
          ...value,
        });
      });
      const apiStatus = await this.savePdiNGTrackingMasters({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
      }
      return apiStatus;
    },
    async validateAndUploadFileData(fileData, uploadedFile, selectedCanId, isPyro) {
      const file = uploadedFile.target.files[0];
      const canData = this.canMasterData[selectedCanId];
      const fileName = file.name.split('.')[0];
      if (fileName === `${this.batterypackbarcode}_${selectedCanId}`) {
        if (!this.canResultObj[selectedCanId]) {
          this.canResultObj[selectedCanId] = {};
        }
        this.isEnableSave = true;
        const uploadData = {};
        if (isPyro) {
          const currentRow = fileData[0];
          const psFileParam = [
            { key: 'CH1', name: 'Pyro Switch' },
            { key: 'CH2', name: 'HVIL' },
            { key: 'CH3', name: 'Wire Pinch' },
          ];
          for (let i = 0; i < psFileParam.length; i += 1) {
            const temp = psFileParam[i];
            uploadData[temp.name] = {};
            uploadData[temp.name].value = currentRow[temp.key];
            uploadData[temp.name].description = currentRow[temp.key] === 1 ? 'Fault' : 'No Fault';
          }
        } else {
          const keys = {
            name: 'Direction',
            physicalValue: 'Timesteamp',
            description: 'Name',
          };
          for (let index = 0; index < fileData.length; index += 1) {
            const currentRow = fileData[index];
            uploadData[currentRow[keys.name]] = {};
            uploadData[currentRow[keys.name]].value = currentRow[keys.physicalValue];
            uploadData[currentRow[keys.name]].description = currentRow[keys.description];
          }
        }
        const updatedCanMasterList = [];
        let isPassed = true;
        for (let index = 0; index < canData.length; index += 1) {
          let isValid = true;
          const canItem = canData[index];
          let csvValue = uploadData[canItem.parameternname]
            ? uploadData[canItem.parameternname].value : undefined;
          const actualvalue = csvValue;
          const description = uploadData[canItem.parameternname]
            ? uploadData[canItem.parameternname].description : 'Parameter missing in CSV';
          if (csvValue === undefined) {
            console.log(`${canItem.parameternname} -- ${csvValue}`);
          }
          let parshValue = Number(csvValue);
          if (Number.isNaN(parshValue)) {
            if (csvValue === undefined) {
              csvValue = 'Parameter missing in CSV';
              isPassed = false;
              isValid = false;
            } else {
              // remove special char and char from received csvValue
              parshValue = +csvValue.replace(/[^0-9.]/g, '');
            }
          }
          if (canItem.isboolean) {
            if (!(csvValue === canItem.expectedvalue)) {
              isPassed = false;
              isValid = false;
              csvValue = canItem[canItem.expectedvalue] || canItem.expectedvalue;
            } else {
              csvValue = canItem[csvValue];
            }
            csvValue = description;
          } else if (parshValue > canItem.maxvalue || parshValue < canItem.minvalue) {
            isPassed = false;
            isValid = false;
          }
          const updatedCanItem = {
            ...canItem,
            isValid,
            parshValue,
            parameterstringvalue: csvValue,
            actualvalue,
            physicalValue: csvValue,
          };
          updatedCanMasterList.push(updatedCanItem);
        }
        this.canmasterStatusMap[selectedCanId] = isPassed;
        this.canMasterData[selectedCanId] = updatedCanMasterList;
        const param = file.name.split('.');
        const formData = new FormData();
        formData.append(`files_${param}`, file);
        const filetype = 'file';
        const filePayload = {
          formData,
          filename: `${param[0]}`,
          fileextension: param[param.length - 1],
          filetype,
          filecontent: 'file',
          assetid: canData[0].assetid,
        };
        this.canResultObj[selectedCanId].fileData = filePayload;
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please upload valid file',
        });
      }
    },
    async saveCANData() {
      if (Object.keys(this.canResultObj).length) {
        this.finalCANResult = '';
        const now = new Date().getTime();
        const totalCAN = Object.entries(this.canResultObj).length;
        let index = 0;
        let isCanFailed = false;
        Object.entries(this.canResultObj).forEach(async (entry) => {
          const [key, value] = entry;
          const filePayload = value.fileData;
          const currentCans = this.canMasterData[key];
          const canStatusMap = this.canmasterStatusMap[key];
          if (!isCanFailed && !canStatusMap) {
            isCanFailed = true;
          }
          index += 1;
          if (currentCans) {
            await this.postFileData({ filePayload });
            const tempCANResult = this.setCANParam(currentCans, canStatusMap);
            this.finalCANResult = canStatusMap ? 'OK' : 'NOTOK';
            const canParamList = tempCANResult.canparameters;
            await this.saveCANParameters(canParamList);
            if (totalCAN === index && !isCanFailed) {
              const m = this.moduleList[1];
              this.selectedItem = m;
            }
          }
        });
        // if CAN fail then write record in pditesting for qualityresult as notok
        if (isCanFailed) {
          this.endTime = new Date().valueOf();
          const duration = this.endTime - this.startTime;
          const canResultObj = [{
            starttime: this.startTime,
            endtime: this.endTime,
            duration,
            customer: this.previousMachineStatus.customer,
            model: this.previousMachineStatus.model,
            variant: this.previousMachineStatus.variant,
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            machinename: this.plan.machinename,
            linename: this.plan.linename,
            assetid: this.plan.assetid,
            batterypackbarcode: this.batterypackbarcode,
            packbarcode: this.packbarcode,
            qualityresult: 'NOTOK',
            timestamp: now,
            operatorname: this.selectedOperator.operatorname,
            operatorcode: this.selectedOperator.operatorcode,
          }];
          this.saveCANResult(canResultObj);
        }
      }
    },
    setCANParam(value, canStatusMap) {
      const payloadList = [];
      const now = new Date().getTime();
      value.forEach((item) => {
        payloadList.push({
          customer: this.previousMachineStatus.customer,
          model: this.previousMachineStatus.model,
          variant: this.previousMachineStatus.variant,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          batterypackbarcode: this.batterypackbarcode,
          packbarcode: this.packbarcode,
          parametername: item.parameternname,
          parametervalue: item.actualvalue,
          parameterstringvalue: item.parameterstringvalue,
          modifiedparametervalue: item.parshValue,
          expectedvalue: item.expectedvalue,
          expectedvaluerange: item.isboolean ? item.maxvalue.toString() : `${item.minvalue} ~ ${item.maxvalue}`,
          minvalue: item.minvalue,
          maxvalue: item.maxvalue,
          status: item.isValid ? 'OK' : 'NG',
          qualityresult: canStatusMap ? 'OK' : 'NOTOK',
          canresult: canStatusMap ? 'CAN Test Pass' : 'CAN Test Failed',
          canfileid: this.fileData.id,
          cannumber: item.cannumber,
          timestamp: now,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        });
      });
      return { canparameters: payloadList, canresult: canStatusMap };
    },
    async saveCANParameters(payload) {
      const response = await this.saveBulkRecords({ payload, elementName: 'pdicantestparameterresult' });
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
    },
    async saveCANResult(payload) {
      const response = await this.saveBulkRecords({ payload, elementName: 'pditesting' });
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
    },
    setCanMasterData(canmasters) {
      const canmasterdata = {};
      Object.entries(canmasters).forEach(([key, value]) => {
        const canData = [];
        const sortedBySequenceAscending = value.slice().sort((a, b) => a.sequence - b.sequence);
        sortedBySequenceAscending.forEach((item) => {
          if (item.isboolean) {
            // eslint-disable-next-line no-param-reassign
            item.expectedvaluerange = item[item.expectedvalue] || item.expectedvalue;
          } else {
            // eslint-disable-next-line no-param-reassign
            item.expectedvaluerange = `${item.minvalue} ~ ${item.maxvalue}`;
          }
          canData.push(item);
        });
        canmasterdata[key] = canData;
      });
      return canmasterdata;
    },
    async startNewCycle() {
      this.resetPack();
    },
    async printData() {
      this.printCheckListData = [];
      // let count = 0;
      this.modelName = this.previousMachineStatus.model;
      this.dateTime = '';
      await this.fetchPdiPrintMaster(this.previousMachineStatus);
      const data = this.pdiPrintSequenceMaster;
      this.printCheckListData = data;
      const tempParamCount = Object.keys(this.pdiPrintElementMaster).length;
      let tempCount = 0;
      Object.keys(this.pdiPrintElementMaster).forEach(async (_key) => {
        const recode = await this.fetchPdiPrintingData({
          elementname: _key,
          batterypackbarcode: this.batterypackbarcode,
          startdate: getStartDate(new Date().valueOf(), this.dayThreshold || 10),
          packbarcode: this.packbarcode,
        });
        tempCount += 1;
        if (recode) {
          if (_key === 'repowertestdata') {
            await recode[0].DataList.forEach((element) => {
              const index = data
                .findIndex((object) => object.parametername === element.Name);
              const obj = data[index];
              obj.status = element.Value || '';
              data[index] = obj;
              this.printCheckListData = [...data];
            });
            // count += 1;
          } else {
            const newRecordObj = {};
            const newArr = [];
            for (let i = 0; i < recode.length; i += 1) {
              if (!newRecordObj[recode[i].parametername]) {
                newRecordObj[recode[i].parametername] = {};
                this.modelName = recode[i].model;
                this.dateTime = (''
                  .concat(recode[i].day)
                  .concat('/')
                  .concat(recode[i].month)
                  .concat('/')
                  .concat(recode[i].year)) || '';
                newArr.push(recode[i]);
              }
            }
            newArr.forEach((element) => {
              const index = data
                .findIndex((object) => object.parametername === element.parametername);
              if (index >= 0) {
                const obj = data[index];
                obj.status = element[obj.valuekey] || '';
                obj.status += ' '.concat(element.unit || '');
                data[index] = obj;
                this.printCheckListData = [...data];
              }
            });
            // count += 1;
          }
        }
        // else {
        //   count += 1;
        // }
        if (tempParamCount === tempCount && this.printCheckListData.length !== 0) {
          this.print.print(document.getElementById('table'), [this.tableStyle]);
        }
      });
    },
    // TODO call this function for clear data
    resetPack() {
      this.batterypackbarcode = '';
      this.canmasterStatusMap = {};
      this.PDICanMaster = this.pdiCanMaster;
      this.canResultObj = {};
      this.resetVisualCheck();
      this.visualCheckListParam = [];
      this.isEnableSave = false;
      this.isNewPack = false;
      this.ngTrackers = [{
        issueDescription: '',
        action: '',
        status: false,
      }];
      this.canMasterData = this.setCanMasterData(this.pdiCanMaster);
      [this.selectedItem] = this.moduleList;
    },
    async verifyBarcode() {
      this.model = '';
      this.packbarcode = '';
      this.isSubmitStatus = false;
      this.finalCANResult = '';
      this.startTime = new Date().valueOf();
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      await this.checkPreviousMachineStatus({
        elementName: elementname,
        machinename: previousmachinename,
        key: barcodekey,
        barcode: this.batterypackbarcode,
        startdate,
      });
      if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
        // TODO on barcode scan logic
        const customer = this.previousMachineStatus.customer || this.plan.customer;
        this.packbarcodeSize = await this.fetchBarcodeDefination(customer);
        await this.fetchMaster(this.previousMachineStatus.model);
        this.model = this.previousMachineStatus.model;
        this.packbarcode = this.previousMachineStatus.packbarcode;
        this.isNewPack = true;
      } else {
        this.isPreviousMachineOk = '';
        this.setAlert({
          show: true,
          type: 'error',
          message: `Pack is not tested on ${previousmachinename}`,
        });
      }
    },
    async checkAlreadyProcessed() {
      const res = await this.checkBarcodeAlreadyProcessed({
        plan: this.plan,
        batterypackbarcode: this.batterypackbarcode,
      });
      if (res && res.qualityresult === 'OK') {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Duplicate battery packbarcode',
        });
      } else {
        // this.isNewPack = true;
        // TODO enable for previous station verification
        this.verifyBarcode();
      }
    },
  },
};
</script>
