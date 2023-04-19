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
              <VisualCheck v-if="selectedItem._id=='642c391ab4eaaa0c95992fa7'"
              :handleFileImport="handleFileImport" :key="selectedItem._id" :tabId="selectedItem._id"
              :testResult="canmasterStatusMap[selectedItem._id]" :canmasters="selectedItem.name"
              :indexRef='selectedItem.modulename'
              ></VisualCheck>
            </v-row>
            <v-row>
              <CheckList v-if="selectedItem._id=='642c391ab4eaaa0c95992fa8'"
              :handleFileImport="handleFileImport" :key="selectedItem._id" :tabId="selectedItem._id"
              :testResult="canmasterStatusMap[selectedItem._id]" :canmasters="selectedItem.name"
              :indexRef='selectedItem.modulename'
              ></CheckList>
            </v-row>
            <v-row>
              <NGTracker v-if="selectedItem._id=='642c391ab4eaaa0c95992fa9'"
              :handleFileImport="handleFileImport" :key="selectedItem._id" :tabId="selectedItem._id"
              :testResult="canmasterStatusMap[selectedItem._id]" :canmasters="selectedItem.name"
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
import VisualCheck from './VisualCheck.vue';
import CheckList from './CheckList.vue';
import NGTracker from './NGTracker.vue';

export default {
  name: 'eol-testing',
  components: {
    CheckList,
    MenuButton,
    VisualCheck,
    NGTracker,
  },
  data() {
    return {
      tab: null,
      linename: null,
      canmasterMapList: {},
      canmasterStatusMap: {},
      tabCanmasterMap: {},
      moduleList: [],
      selectedItem: {},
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
    this.linename = localStorage.getItem('linename');
    console.log('linename: ', this.linename);
    await this.fetchCamsMasters(this.linename);
    console.log(this.canmasters);
    await this.fetchVisualCheckMasters(this.linename);
    console.log(this.canmasters);
    await this.fetchPDICHeckListMasters(this.linename);
    console.log(this.canmasters);
    await this.fetchModulecellmaster({
      linename: '',
      customer: '',
      variant: '',
    });
    this.canmasterMapList = await this.setCanMasterData(this.canmasters);
    const tabListMap = {};
    this.tabs.forEach((tab) => {
      tabListMap[tab.id] = { ...this.canmasterMapList };
    });
    this.tabCanmasterMap = tabListMap;
    this.modulecellmaster.forEach((value, index) => {
      this.moduleList.push({
        ...{
          isFilled: false,
          index,
        },
        ...value,
      });
    });
    [this.selectedItem] = this.moduleList;
  },
  computed: {
    ...mapState('pdiTesting', ['loading', 'canmasters', 'fileData', 'modulecellmaster']),
  },
  methods: {
    ...mapActions('pdiTesting', ['fetchCamsMasters', 'postFileData', 'saveEOLRecordsData', 'fetchModulecellmaster',
      'fetchVisualCheckMasters', 'fetchPDICHeckListMasters']),
    reset() {
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    handleStationClick(item) {
      console.log(item);
      this.selectedItem = item;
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
