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
              v-model="batterypackbarcode"
              @change = 'getBatteryPack($event)'
              outlined dense>
            </v-text-field>
            <span><strong>{{ $t('type') }}</strong></span>
            <pre><strong>{{ plan.moduledescription }}</strong></pre>
            <div class="mt-4" >
                <span><strong>{{ $t('printLabel') }}</strong></span>
            </div>
              <v-btn :disabled="!batterypackbarcode"
              class="text-none mt-2" color="secondary" @click="printData">
                {{ $t('print') }}
              </v-btn>
          </v-col>
          <v-col cols="12" md="10" sm="8" v-if="batterypackbarcode">
            <v-row class="mt-1">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              @handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <CanTest class="pa-1 ma-1" v-if="selectedItem._id=='CAN_TEST'"
              :canMasterData="canMasterData" :handleFileImport="handleFileImport"
              :canmasterStatusMap="canmasterStatusMap"
              :barcode="batterypackbarcode"></CanTest>
            </v-row>
            <v-row>
              <VisualCheck v-if="selectedItem._id=='VISUAL_CHECK'"
              :saveVisualCheck="saveVisualCheck"
              :indexRef='selectedItem.modulename' :PDIVisualCheckMaster="PDIVisualCheckMaster"
              :barcode="batterypackbarcode"></VisualCheck>
            </v-row>
            <v-row>
              <CheckList v-if="selectedItem._id=='CHECK_LIST'"
              :saveCheckList="saveCheckList" :key="selectedItem._id"
              :indexRef='selectedItem.modulename'
              :PDICheckListMaster="PDICheckListMaster"
              :barcode="batterypackbarcode"></CheckList>
            </v-row>
            <v-row>
              <NGTracker v-if="selectedItem._id=='NG_TRACKER'"
              :indexRef='selectedItem.modulename'
              :ngTrackers="ngTrackers"
              :saveNGTracking="saveNGTracking"
              :barcode="batterypackbarcode"></NGTracker>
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
  <div v-show="false">
    <v-card>
      <table id="table">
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
        <tr v-for="(item) in printCheckListData"
          :key="item._id">
          <td>{{ item.sequence }}</td>
          <td>{{ item.machinename }}</td>
          <td>{{ item.parametername }}</td>
          <td>{{ item.parameterdescription }}</td>
          <td>{{ item.standards }}</td>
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
      linename: null,
      batterypackbarcode: '',
      canMasterData: {},
      canmasterStatusMap: {},
      PDICanMaster: [],
      PDICheckListMaster: [],
      PDIVisualCheckMaster: [],
      assetid: null,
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
          _id: 'CHECK_LIST',
          modulename: 'Check List',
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
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      await this.fetchPdiCanMasters(this.plan);
      await this.fetchPdiCheckMasters(this.plan);
      this.resetCheckList();
      this.resetVisualCheck();
      this.PDICanMaster = this.pdiCanMaster;
      this.canMasterData = await this.setCanMasterData(this.pdiCanMaster);
      [this.selectedItem] = this.moduleList;
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('pdiTesting', ['loading', 'pdiCanMaster', 'pdiCheckListMaster', 'pdiVisualCheckMaster',
      'fileData', 'planning', 'pdiPrintSequenceMaster', 'pdiPrintElementMaster']),
  },
  methods: {
    ...mapActions('pdiTesting', ['fetchPdiCanMasters', 'fetchPdiCheckMasters',
      'savePDICheckMaster', 'savePdiNGTrackingMasters',
      'postFileData', 'savePDICanRecordsData', 'fetchInProgressPlanList', 'fetchPdiPrintMaster',
      'fetchPdiPrintingData', 'saveBulkRecords']),
    ...mapMutations('helper', ['setAlert']),
    handleStationClick(item) {
      this.selectedItem = item;
    },
    getBatteryPack(barcode) {
      this.batterypackbarcode = barcode;
    },
    convertCSVtoJSON(input, uploadedFile, selectedCanId) {
      const allLines = input.split('\n');
      const lines = allLines.slice(2);
      const header = lines[0].split(',');
      const output = lines.slice(1).map((line) => {
        const fields = line.split(',');
        return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
      });
      this.validateAndUploadFileData(output, uploadedFile, selectedCanId);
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
      const payload = [];
      this.PDIVisualCheckMaster.forEach((value) => {
        payload.push({
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          status,
          batterypackbarcode: this.batterypackbarcode,
          visualcheckimage: value.standards,
          parameterdetails: value.specification,
          parameternname: value.parameter,
          remark: value.remark,
          inputtype: value.inputtype,
          group: value.group,
        });
      });
      const apiStatus = await this.savePDICheckMaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
        this.resetVisualCheck();
      }
    },
    resetVisualCheck() {
      this.PDIVisualCheckMaster = [];
      this.pdiVisualCheckMaster.forEach((value, index) => {
        if (!this.assetid) {
          this.assetid = value.assetid;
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
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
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
        });
      });
      const apiStatus = await this.savePDICheckMaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
        this.resetCheckList();
      }
    },
    async saveNGTracking(ngtrackers) {
      const payload = [];
      ngtrackers.forEach((value) => {
        payload.push({
          ...{
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            customer: this.plan.customer,
            model: this.plan.model,
            variant: this.plan.variant,
            machinename: this.plan.machinename,
            assetid: this.plan.assetid,
            linename: this.plan.linename,
            batterypackbarcode: this.batterypackbarcode,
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
    async validateAndUploadFileData(fileData, uploadedFile, selectedCanId) {
      const file = uploadedFile.target.files[0];
      const canData = this.canMasterData[selectedCanId];
      const fileName = file.name.split('.')[0];
      if (fileName === `${this.batterypackbarcode}_${selectedCanId}`) {
        const uploadData = {};
        for (let index = 0; index < fileData.length; index += 1) {
          const currentRow = fileData[index];
          uploadData[currentRow.Name] = {};
          uploadData[currentRow.Name].value = currentRow['Physical value'];
          uploadData[currentRow.Name].description = currentRow.Description;
        }
        const updatedCanMasterList = [];
        let isPassed = true;
        for (let index = 0; index < canData.length; index += 1) {
          let isValid = true;
          const canItem = canData[index];
          let csvValue = uploadData[canItem.parameternname].value;
          const { description } = uploadData[canItem.parameternname];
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
            actualvalue: uploadData[canItem.parameternname].value,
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
        await this.postFileData({ filePayload });
        this.saveData(selectedCanId);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please upload valid file',
        });
      }
    },
    saveData(selectedCanId) {
      const currentCans = this.canMasterData[selectedCanId];
      const canStatusMap = this.canmasterStatusMap[selectedCanId];
      const payloadList = [];
      let candetails = {};
      const now = new Date().getTime();
      currentCans.forEach((item) => {
        payloadList.push({
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          batterypackbarcode: this.batterypackbarcode,
          parametername: item.parameternname,
          parametervalue: item.actualvalue,
          parameterstringvalue: item.parameterstringvalue,
          modifiedparametervalue: item.parshValue,
          expectedvalue: item.expectedvalue,
          expectedvaluerange: item.isboolean ? item.maxvalue.toString() : `${item.minvalue} ~ ${item.maxvalue}`,
          minvalue: item.minvalue,
          maxvalue: item.maxvalue,
          status: item.isValid ? 'OK' : 'NG',
          canresult: canStatusMap ? 'CAN Test Pass' : 'CAN Test Failed',
          canfileid: this.fileData.id,
          cannumber: item.cannumber,
          timestamp: now,
        });
        candetails = {
          cannumber: item.cannumber,
          canresult: canStatusMap ? 'CAN Test Pass' : 'CAN Test Failed',
          canfileid: this.fileData.id,
          timestamp: now,
        };
      });
      const canResultObj = [{
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        customer: this.plan.customer,
        model: this.plan.model,
        variant: this.plan.variant,
        machinename: this.plan.machinename,
        linename: this.plan.linename,
        assetid: this.plan.assetid,
        batterypackbarcode: this.batterypackbarcode,
        qualityresult: canStatusMap ? 'OK' : 'NOTOK',
        ...candetails,
      }];
      this.saveCANParameters(payloadList);
      this.saveCANResult(canResultObj);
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
        value.forEach((item) => {
          if (item.isboolean) {
            item.expectedvaluerange = item[item.expectedvalue] || item.expectedvalue;
          } else {
            item.expectedvaluerange = `${item.minvalue} ~ ${item.maxvalue}`;
          }
          canData.push(item);
        });
        canmasterdata[key] = canData;
      });
      return canmasterdata;
    },
    async printData() {
      this.printCheckListData = [];
      let count = 0;
      await this.fetchPdiPrintMaster(this.plan);
      const data = this.pdiPrintSequenceMaster;
      Object.keys(this.pdiPrintElementMaster).forEach(async (_key) => {
        const recode = await this.fetchPdiPrintingData({
          elementname: _key,
          batterypackbarcode: this.batterypackbarcode,
        });
        if (recode) {
          if (_key === 'repowertestdata') {
            await recode[0].DataList.forEach((element) => {
              const index = data
                .findIndex((object) => object.parametername === element.Name);
              const obj = data[index];
              obj.status = element.Value;
              data[index] = obj;
              this.printCheckListData = [...data];
            });
            count += 1;
          } else {
            await recode.forEach((element) => {
              const index = data
                .findIndex((object) => object.parametername === element.parametername);
              const obj = data[index];
              obj.status = element.status;
              data[index] = obj;
              this.printCheckListData = [...data];
            });
            count += 1;
          }
        } else {
          count += 1;
        }
        if (count === Object.keys(this.pdiPrintElementMaster).length
        && this.printCheckListData.length !== 0) {
          this.print.print(document.getElementById('table'), [this.tableStyle]);
        }
      });
    },
    // TODO call this function for clear data
    resetCan() {
      this.batterypackbarcode = '';
      this.canmasterStatusMap = {};
      this.PDICanMaster = this.pdiCanMaster;
      this.ngTrackers = [{
        issueDescription: '',
        action: '',
        status: false,
      }];
      this.canMasterData = this.setCanMasterData(this.pdiCanMaster);
    },
  },
};
</script>
