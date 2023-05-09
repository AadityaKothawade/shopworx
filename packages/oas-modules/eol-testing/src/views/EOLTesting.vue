<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col>
            <v-row>
              <v-tabs v-model="tab" background-color="primary" dark>
                <v-tab v-for="tabItem in tabs" :key="tabItem.id"> {{ tabItem.name }}
                </v-tab>
              </v-tabs>
            </v-row>
            <v-tabs-items v-model="tab" class="mt-4 pt-0">
              <v-tab-item v-for="tabItem in tabs" :key="tabItem.id">
                <v-row>
                  <v-col cols="6" md="3" sm="4">
                <pre><strong>{{ $t('batteryPack') }}</strong></pre>
                <v-text-field class="v-text-width mr-3"
                @change = 'getBatteryPack($event, tabItem.id)'
                outlined dense>
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
              </v-col>
              <v-col cols="12" md="9" sm="12" class="pa-0">
                  <v-card-text>
                    <EOLTestResult
                    v-for="(value, key) in tabCanmasterMap[tabItem.id]?.canParameterList"
                      :handleFileImport="handleFileImport" :key="key" :tabId="tabItem.id"
                      :testResult="canmasterStatusMap[tabItem.id]" :canmasters="value"
                      :barcode="tabCanmasterMap[tabItem.id].batteryPackBarCode"
                      :isFileUploaded="canmasterStatusMap[tabItem.id] !== undefined ?
                      canmasterStatusMap[tabItem.id][key] : false"
                      :indexRef='key'>
                    </EOLTestResult>
                    <EOLTestResult indexRef='Re Power Test' testResultMessage=''
                      :testResult="testResult" :isDetailed=false></EOLTestResult>
                  </v-card-text>
                </v-col>
                </v-row>
              </v-tab-item>
            </v-tabs-items>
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

import EOLTestResult from './EOLTestResult.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'eol-testing',
  components: {
    EOLTestResult,
    Dialog,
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
      plan: {},
      dialog: false,
    };
  },
  async created() {
    await this.fetchCamsMasters();
    this.stationname = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    const response = await this.fetchInProgressPlanList({
      stationname: this.stationname, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      this.canmasterMapList = await this.setCanMasterData(this.canmasters);
      const tabListMap = {};
      this.tabs.forEach((tab) => {
        tabListMap[tab.id] = {
          ...{
            ...{ batteryPackBarCode: '' },
            ...{
              canParameterList: this.canmasterMapList ? { ...this.canmasterMapList } : {},
            },
          },
        };
      });
      this.tabCanmasterMap = tabListMap;
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('eolTesting', ['loading', 'canmasters', 'fileData', 'planning']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('eolTesting', ['fetchCamsMasters', 'postFileData', 'saveEOLRecordsData',
      'fetchInProgressPlanList']),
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
      const fileName = file.name.split('.')[0];
      if (fileName === `${this.tabCanmasterMap[selectedTabId].batteryPackBarCode}_${inputRef}`) {
        const canList = this.tabCanmasterMap[selectedTabId].canParameterList[inputRef];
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
          if (canItem.isboolean) {
            if (!(csvValue === canItem.expectedvalue)) {
              isPassed = false;
              isValid = false;
            }
            csvValue = canItem[csvValue];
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
        this.tabCanmasterMap[selectedTabId].canParameterList[inputRef] = updatedCanMasterList;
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
          assetid: this.plan.assetid,
        };
        await this.postFileData({ filePayload });
        this.saveData(inputRef, selectedTabId);
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please upload valid file',
        });
      }
    },
    saveData(inputRef, selectedTabId) {
      const currentTabCans = this.tabCanmasterMap[selectedTabId].canParameterList;
      const canList = currentTabCans[inputRef];
      const tabCanmasterStatusMap = this.canmasterStatusMap[selectedTabId];
      const payloadList = [];
      canList.forEach((item) => {
        payloadList.push({
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer: this.plan.customer,
          model: this.plan.model,
          variant: this.plan.variant,
          stationname: this.plan.stationname,
          linename: this.plan.linename,
          assetid: this.plan.assetid,
          batterypackbarcode: this.tabCanmasterMap[selectedTabId].batteryPackBarCode,
          parametername: item.parameternname,
          parametervalue: item.physicalValue,
          parameterexpectedvalue: item.expectedvalue,
          expectedvaluerange: item.isboolean ? item.maxvalue.toString() : `${item.minvalue} ~ ${item.maxvalue}`,
          minvalue: item.minvalue,
          maxvalue: item.maxvalue,
          status: item.isValid ? 'OK' : 'NG',
          canresult: tabCanmasterStatusMap[inputRef] ? 'CAN Test Pass' : 'CAN Test Failed',
          canfileid: this.fileData.id,
          cannumber: item.cannumber,
          channelnumber: selectedTabId,
          timestamp: new Date().getTime(),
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
    getBatteryPack(barcode, tabId) {
      this.tabCanmasterMap[tabId].batteryPackBarCode = barcode;
    },
  },
};
</script>

<style>

.v-text-field__details {
  margin: 1px !important;
}
</style>
