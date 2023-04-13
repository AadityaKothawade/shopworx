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
            <v-row>
              <v-tabs v-model="tab" background-color="primary" dark>
                <v-tab v-for="tabItem in tabs" :key="tabItem.id"> {{ tabItem.name }}
                </v-tab>
              </v-tabs>
            </v-row>
            <v-tabs-items v-model="tab" class="mt-4 pt-0">
              <v-tab-item v-for="tabItem in tabs" :key="tabItem.id">
                <v-row>
                  <v-card-text>
                    <EOLTestResult v-for="(value, key) in tabCanmasterMap[tabItem.id]"
                      :handleFileImport="handleFileImport" :key="key" :tabId="tabItem.id"
                      :testResult="canmasterStatusMap[tabItem.id]" :canmasters="value"
                      :indexRef='key'>
                    </EOLTestResult>
                    <EOLTestResult indexRef='Re Power Test' testResultMessage=''
                      :testResult="testResult" :isDetailed=false></EOLTestResult>
                  </v-card-text>
                </v-row>
              </v-tab-item>
            </v-tabs-items>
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

import EOLTestResult from './EOLTestResult.vue';

export default {
  name: 'eol-testing',
  components: {
    EOLTestResult,
  },
  data() {
    return {
      tab: null,
      canmasterMapList: {},
      canmasterStatusMap: {},
      tabCanmasterMap: {},
      tabs: [{
        name: 'Channel 1',
        id: 'channel1',
      },
      {
        name: 'Channel 2',
        id: 'channel2',
      },
      {
        name: 'Channel 3',
        id: 'channel3',
      },
      {
        name: 'Channel 4',
        id: 'channel4',
      },
      ],
      testResult: { 'Re Power Test': true },
    };
  },
  async created() {
    await this.fetchCamsMasters();
    this.canmasterMapList = await this.setCanMasterData(this.canmasters);
    const tabListMap = {};
    this.tabs.forEach((tab) => {
      tabListMap[tab.id] = { ...this.canmasterMapList };
    });
    this.tabCanmasterMap = tabListMap;
  },
  computed: {
    ...mapState('eolTesting', ['loading', 'canmasters', 'fileData']),
  },
  methods: {
    ...mapActions('eolTesting', ['fetchCamsMasters', 'postFileData', 'saveEOLRecordsData']),
    reset() {
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    convertCSVtoJSON(inputRef, input, uploadedFile, selectedTabId) {
      const allLines = input.split('\n');
      const lines = allLines.slice(3);
      const header = lines[0].split(',');
      const output = lines.slice(1).map((line) => {
        const fields = line.split(',');
        return Object.fromEntries(header.map((h, i) => [h, fields[i]]));
      });
      this.validateAndUploadFileData(inputRef, output, uploadedFile, selectedTabId);
    },
    handleFileImport(inputRef, uploadedFile, selectedTabId) {
      const file = uploadedFile.target.files[0];
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = (e) => this.convertCSVtoJSON(
        inputRef,
        e.target.result,
        uploadedFile,
        selectedTabId,
      );
    },
    async validateAndUploadFileData(inputRef, fileData, uploadedFile, selectedTabId) {
      const file = uploadedFile.target.files[0];
      const tabCanMasterList = this.tabCanmasterMap[selectedTabId];
      // const canList = this.canmasterMapList[inputRef];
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
      let tabCanmasterStatusMap = this.canmasterStatusMap[selectedTabId];
      if (tabCanmasterStatusMap === undefined) {
        tabCanmasterStatusMap = {};
      }
      tabCanmasterStatusMap[inputRef] = isPassed;
      this.canmasterStatusMap[selectedTabId] = tabCanmasterStatusMap;
      tabCanMasterList[inputRef] = updatedCanMasterList;
      this.tabCanmasterMap[selectedTabId] = tabCanMasterList;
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
      this.saveData(inputRef, selectedTabId);
    },
    saveData(inputRef, selectedTabId) {
      const currentTabCans = this.tabCanmasterMap[selectedTabId];
      const canList = currentTabCans[inputRef];
      const tabCanmasterStatusMap = this.canmasterStatusMap[selectedTabId];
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
          canfileid: this.fileData.id, // "6414dc9af90e5303bc64db89",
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
