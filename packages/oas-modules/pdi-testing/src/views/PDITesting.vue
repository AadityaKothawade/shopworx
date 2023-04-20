<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="6" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('eolTesting') }}</strong>
              </v-col>
              <v-col cols="12">
                <pre><strong>{{ $t('batteryPack') }}</strong></pre>
                <pre><strong>12345-65214-8563</strong></pre>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger IV</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="12">
            <v-row class="mt-1">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row>
              <CanTest class="pa-1 ma-1" v-if="selectedItem._id=='CAN_TEST'"></CanTest>
            </v-row>
            <v-row>
              <VisualCheck v-if="selectedItem._id=='VISUAL_CHECK'"
              :saveVisualCheck="saveVisualCheck"
              :indexRef='selectedItem.modulename' :PDIVisualCheckMaster="PDIVisualCheckMaster"
              ></VisualCheck>
            </v-row>
            <v-row>
              <CheckList v-if="selectedItem._id=='CHECK_LIST'"
              :saveCheckList="saveCheckList" :key="selectedItem._id"
              :indexRef='selectedItem.modulename'
              :PDICheckListMaster="PDICheckListMaster"
              ></CheckList>
            </v-row>
            <v-row>
              <NGTracker v-if="selectedItem._id=='NG_TRACKER'"
              :indexRef='selectedItem.modulename'
              ></NGTracker>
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
} from 'vuex';

import MenuButton from './MenuButton.vue';
import CanTest from './CanTesting.vue';
import VisualCheck from './VisualCheck.vue';
import CheckList from './CheckList.vue';
import NGTracker from './NGTracker.vue';

export default {
  name: 'pdi-testing',
  components: {
    CheckList,
    MenuButton,
    VisualCheck,
    NGTracker,
    CanTest,
  },
  data() {
    return {
      linename: null,
      canmasterMapList: {},
      canmasterStatusMap: {},
      tabCanmasterMap: {},
      PDICanMaster: [],
      PDICheckListMaster: [],
      PDIVisualCheckMaster: [],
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
      testResult: { 'Re Power Test': true },
    };
  },
  async created() {
    this.linename = localStorage.getItem('linename');
    await this.fetchPdiCamsMasters(this.linename);
    await this.fetchPdiVisualCheckMasters(this.linename);
    await this.fetchPdiCheckListMasters(this.linename);
    this.PDICanMaster = this.pdiCanMaster;

    this.pdiVisualCheckMaster.forEach((value, index) => {
      this.PDIVisualCheckMaster.push({
        ...{
          remark: 'Hello',
          index,
        },
        ...value,
      });
    });

    this.pdiCheckListMaster.forEach((value, index) => {
      this.PDICheckListMaster.push({
        ...value,
        ...{
          status: index % 2 === 0,
          index,
        },
      });
    });
    this.canmasterMapList = await this.setCanMasterData(this.canmasters);
    [this.selectedItem] = this.moduleList;
  },
  computed: {
    ...mapState('pdiTesting', ['loading', 'pdiCanMaster', 'pdiCheckListMaster', 'pdiVisualCheckMaster']),
  },
  methods: {
    ...mapActions('pdiTesting', ['fetchPdiCamsMasters', 'fetchPdiVisualCheckMasters', 'fetchPdiCheckListMasters',
      'savePDICheckListMaster', 'savePDIVisualCheckMaster', 'fetchPdiNGTestingMasters']),
    handleStationClick(item) {
      this.selectedItem = item;
    },
    convertCSVtoJSON(inputRef, input, uploadedFile, selectedCanId) {
      const allLines = input.split('\n');
      const lines = allLines.slice(3);
      const header = lines[0].split(',');
      const output = lines.slice(1).map((line) => {
        const fields = line.split(',');
        return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
      });
      this.validateAndUploadFileData(inputRef, output, uploadedFile, selectedCanId);
    },
    handleFileImport(inputRef, uploadedFile, selectedCanId) {
      const file = uploadedFile.target.files[0];
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = (e) => this.convertCSVtoJSON(
        inputRef,
        e.target.result,
        uploadedFile,
        selectedCanId,
      );
    },
    saveVisualCheck() {
      // remark
      // status
      // visualcheckimage
      // parameterdetails
      // parameternname
      // serialno
      // batterypackbarcode
      // model
      // variant
      // customer
      // stationname
      // linename
      // date
      // shiftName
      // holidayName
      // isHoliday
      // breakName
      // isBreak
      // shiftHour
      // hour
      // day
      // week
      // month
      // year
      console.log(this.PDIVisualCheckMaster);
    },
    saveCheckList() {
      /*
      "tagName": "year",
                "tagName": "month",
                "tagName": "week",
                "tagName": "day",
                "tagName": "hour",
                "tagName": "shiftHour",
                "tagName": "isBreak",
                "tagName": "breakName",
                "tagName": "isHoliday",
                "tagName": "holidayName",
                "tagName": "shiftName",
                "tagName": "date",
                "tagName": "linename",
                "tagName": "stationname",
                "tagName": "customer",
                "tagName": "variant",
                "tagName": "model",
                "tagName": "serialno",
                "tagName": "batterypackbarcode",
                "tagName": "checkpoint",
                "tagName": "specifications",
                "tagName": "checkingmethod",
                "tagName": "status",
                "tagName": "remark",
      */
      console.log(this.PDIVisualCheckMaster);
    },
    async validateAndUploadFileData(inputRef, fileData, uploadedFile, selectedCanId) {
      const file = uploadedFile.target.files[0];
      const tabCanMasterList = this.tabCanmasterMap[selectedCanId];
      const canList = tabCanMasterList[inputRef];
      const uploadData = {};
      for (let index = 0; index < fileData.length; index += 1) {
        const currentRow = fileData[index];
        uploadData[currentRow.Name] = currentRow['Physical value'];
      }
      const updatedCanMasterList = [];
      let isPassed = true;
      for (let index = 0; index < canList.length; index += 1) {
        let isValid = true;
        const canItem = canList[index];
        let csvValue = uploadData[canItem.parameternname];
        let parshValue = Number(csvValue);
        if (Number.isNaN(parshValue)) {
          parshValue = Number(csvValue.slice(0, -1));
        }
        if (canList[index].isboolean) {
          csvValue = canList[index][csvValue];
          parshValue = isPassed;
          isValid = isPassed;
        } else if (parshValue > canItem.maxvalue || parshValue < canItem.minvalue) {
          isPassed = false;
          isValid = false;
        }
        const updatedCanItem = {
          ...canItem,
          isValid,
          parshValue,
          physicalValue: csvValue,
        };
        updatedCanMasterList.push(updatedCanItem);
      }
      let tabCanmasterStatusMap = this.canmasterStatusMap[selectedCanId];
      if (tabCanmasterStatusMap === undefined) {
        tabCanmasterStatusMap = {};
      }
      tabCanmasterStatusMap[inputRef] = isPassed;
      this.canmasterStatusMap[selectedCanId] = tabCanmasterStatusMap;
      tabCanMasterList[inputRef] = updatedCanMasterList;
      this.tabCanmasterMap[selectedCanId] = tabCanMasterList;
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
        assetid: 10,
      };
      await this.postFileData({ filePayload });
      this.saveData(inputRef, selectedCanId);
    },
    saveData(inputRef, selectedCanId) {
      const currentTabCans = this.tabCanmasterMap[selectedCanId];
      const canList = currentTabCans[inputRef];
      const tabCanmasterStatusMap = this.canmasterStatusMap[selectedCanId];
      const payloadList = [];
      canList.forEach((item) => {
        payloadList.push({
          batterypackbarcode: '1234567890',
          parametername: item.parametername,
          parametervalu: item.parametervalue,
          parameterexpectedvalue: item.parameterexpectedvalue,
          expectedvaluerange: item.isboolean ? item.maxvalue.toString() : `${item.minvalue} ~ ${item.maxvalue}`,
          minvalue: item.minvalue,
          maxvalue: item.maxvalue,
          status: item.parshValue ? 'OK' : 'NG',
          canresult: tabCanmasterStatusMap[inputRef] ? 'CAN Test Pass' : 'CAN Test Failed',
          canfileid: this.fileData.id,
          cannumber: item.cannumber,
          channelnumber: item.channelnumber,
          assetid: 10,
          timestamp: new Date().getTime,
        });
      });
      this.saveEOLRecordsData({ payload: payloadList });
    },
    setCanMasterData(canmasters) {
      const canmasterMap = {};
      if (canmasters && canmasters.length > 0) {
        for (let index = 0; index < canmasters.length; index += 1) {
          const canMaster = canmasters[index];
          if (canMaster.isboolean) {
            canMaster.expectedvaluerange = canMaster[canMaster.expectedvalue];
          } else {
            canMaster.expectedvaluerange = `${canMaster.minvalue} ~ ${canMaster.maxvalue}`;
          }
          const can = canMaster.cannumber;
          let canList = canmasterMap[can];
          if (!canList) {
            canList = [];
          }
          canList.push(canMaster);
          canmasterMap[can] = canList;
        }
      }
      return canmasterMap;
    },
  },
};
</script>
