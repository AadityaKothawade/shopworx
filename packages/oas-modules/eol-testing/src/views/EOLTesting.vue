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
                  <v-col cols="3" md="2" sm="4">
                <span><strong>{{ $t('batteryPack') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                v-model.trim="tabItem.batterypackbarcode"
                @change = 'getBatteryPack($event, tabItem.id)'
                outlined dense>
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ tabItem.model }}</strong></pre>
                <v-btn class="text-none mt-2" color="secondary" @click="startNewEOLCycle(tabItem)">
                  {{ $t('startNewEOLCycle') }}
                </v-btn>
              </v-col>
              <v-col cols="12" md="10" sm="8" class="pa-0"
                v-if="Object.keys(tabCanmasterMap).length">
                  <v-card-text>
                    <EOLTestResult
                      v-for="(value, key) in tabCanmasterMap[tabItem.id].canParameterList"
                      :handleFileImport="handleFileImport" :key="key" :tabId="tabItem.id"
                      :testResult="canmasterStatusMap[tabItem.id]" :canmasters="value"
                      :barcode="tabCanmasterMap[tabItem.id].batterypackbarcode"
                      :isFileUploaded="canmasterStatusMap[tabItem.id] !== undefined"
                      :indexRef='key'>
                    </EOLTestResult>
                    <EOLTestResult indexRef='Re Power Test'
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
import { getStartDate } from '@shopworx/services/util/date.service';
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
      tabs: [],
      testResult: {},
      plan: {},
      dialog: false,
    };
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.loggedInUserDetails = await this.getLoginUserNameID(this.me.user);
    this.selectedSubMachineDetails = JSON.parse(localStorage.getItem('selectedSubMachineDetails'));
    this.tabs = this.selectedSubMachineDetails;
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      await this.fetchCamsMasters({ machinename: this.machinename, model: this.plan.model });
      const tabListMap = {};
      this.tabs.forEach((tab) => {
        tabListMap[tab.id] = {
          ...{
            ...{ batterypackbarcode: '', model: '' },

            ...{
              canParameterList: {},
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
    ...mapState('user', ['me']),
    ...mapState('eolTesting', ['loading', 'canmasters', 'fileData', 'planning', 'previousMachineStatus']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('eolTesting', ['fetchCamsMasters', 'postFileData',
      'fetchInProgressPlanList', 'saveBulkRecords', 'checkPreviousMachineStatus', 'fetchBarcodeDefination']),
    reset() {
      this.setProductDetails(null);
      this.setSavedChecklist([]);
    },
    async setCANParamToChannel(model, channel, payload) {
      const master = await this.setCanMasterData(this.canmasters, model);
      this.tabCanmasterMap[channel].canParameterList = master;
      this.tabCanmasterMap[channel].plandetails = payload;
    },
    async verifyBarcode(barcode, tabId) {
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          // TODO on barcode scan logic
          const { customer, model, variant } = this.previousMachineStatus;
          for (let i = 0; i < this.tabs.length; i += 1) {
            if (this.tabs[i].id === tabId) {
              this.tabs[i].model = model;
            }
          }
          this.tabCanmasterMap[tabId].packbarcodeSize = await this.fetchBarcodeDefination(customer);
          this.tabCanmasterMap[tabId].batterypackbarcode = barcode;
          this.tabCanmasterMap[tabId].model = model;
          this.setCANParamToChannel(
            this.previousMachineStatus.model,
            tabId,
            { customer, model, variant },
          );
        } else {
          this.isPreviousMachineOk = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: `Pack is invalid in previous machine ${previousmachinename}`,
          });
        }
      }
    },
    convertCSVtoJSON(inputRef, input, uploadedFile, selectedTabId) {
      const allLines = input.split('\n');
      const lines = allLines.slice(2);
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
      if (fileName === `${this.tabCanmasterMap[selectedTabId].batterypackbarcode}_${inputRef}`) {
        const canList = this.tabCanmasterMap[selectedTabId].canParameterList[inputRef];
        const uploadData = {};
        for (let index = 0; index < fileData.length; index += 1) {
          const currentRow = fileData[index];
          uploadData[currentRow.Name] = {};
          uploadData[currentRow.Name].value = currentRow['Physical value'];
          uploadData[currentRow.Name].description = currentRow.Description;
        }
        const updatedCanMasterList = [];
        let isPassed = true;
        for (let index = 0; index < canList.length; index += 1) {
          let isValid = true;
          const canItem = canList[index];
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
      const { customer, model, variant } = this.tabCanmasterMap[selectedTabId].plandetails;
      const canList = currentTabCans[inputRef];
      const tabCanmasterStatusMap = this.canmasterStatusMap[selectedTabId];
      const payloadList = [];
      canList.forEach((item) => {
        payloadList.push({
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          customer,
          model,
          variant,
          machinename: this.plan.machinename,
          linename: this.plan.linename,
          assetid: this.plan.assetid,
          batterypackbarcode: this.tabCanmasterMap[selectedTabId].batterypackbarcode,
          packbarcode: this.getPackBarcode(this.tabCanmasterMap[selectedTabId]),
          parametername: item.parameternname,
          parametervalue: item.actualvalue,
          parameterstringvalue: item.parameterstringvalue,
          modifiedparametervalue: item.parshValue,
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
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        });
      });
      const canResultObj = [{
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        customer,
        model,
        variant,
        machinename: this.plan.machinename,
        linename: this.plan.linename,
        assetid: this.plan.assetid,
        batterypackbarcode: this.tabCanmasterMap[selectedTabId].batterypackbarcode,
        packbarcode: this.getPackBarcode(this.tabCanmasterMap[selectedTabId]),
        canfileid: this.fileData.id,
        channelnumber: selectedTabId,
        canresult: tabCanmasterStatusMap[inputRef] ? 'CAN Test Pass' : 'CAN Test Failed',
        qualityresult: tabCanmasterStatusMap[inputRef] ? 'OK' : 'NOTOK',
        timestamp: new Date().getTime(),
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      }];
      this.saveCANParameters(payloadList);
      this.saveCANResult(canResultObj);
    },
    async saveCANParameters(payload) {
      const response = await this.saveBulkRecords({ payload, elementName: 'cantestparameterresult' });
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
      const response = await this.saveBulkRecords({ payload, elementName: 'cantestresult' });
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
    setCanMasterData(canmasters, model = null) {
      const canmasterMap = {};
      if (canmasters && canmasters.length > 0) {
        for (let index = 0; index < canmasters.length; index += 1) {
          if (model === null || canmasters[index].model === model) {
            const canMaster = canmasters[index];
            if (canMaster.isboolean) {
              const tempVal = canMaster.expectedvalue;
              canMaster.expectedvaluerange = canMaster[tempVal] || tempVal;
            } else {
              canMaster.expectedvaluerange = `${canMaster.minvalue} ~ ${canMaster.maxvalue}`;
            }
            const can = canMaster.cannumber;// + canMaster.model;
            let canList = canmasterMap[can];
            if (!canList) {
              canList = [];
            }
            canList.push(canMaster);
            canmasterMap[can] = canList;
          }
        }
      }
      return canmasterMap;
    },
    async getBatteryPack(barcode, tabId) {
      if (!barcode.trim()) {
        return;
      }
      await this.verifyBarcode(barcode.trim(), tabId);
    },
    getPackBarcode(tabCanmasterMap) {
      const { packbarcodeSize, batteryPackBarCode } = tabCanmasterMap;
      const size = -packbarcodeSize || -6;
      return batteryPackBarCode.slice(size);
    },
    async startNewEOLCycle(tabdetails) {
      for (let i = 0; i < this.tabs.length; i += 1) {
        if (this.tabs[i].id === tabdetails.id) {
          this.tabs[i].batterypackbarcode = '';
          this.tabs[i].model = '';
        }
      }
      const temp = {};
      for (let i = 0; i < this.canmasters.length; i += 1) {
        if (!temp[this.canmasters[i].cannumber]) {
          temp[this.canmasters[i].cannumber] = [this.canmasters[i]];
        } else {
          temp[this.canmasters[i].cannumber].push(this.canmasters[i]);
        }
      }
      this.tabCanmasterMap[tabdetails.id] = {
        batterypackbarcode: '',
        canParameterList: {},
      };
      this.canmasterStatusMap[tabdetails.id] = undefined;
    },
  },
};
</script>

<style>
.v-text-field__details {
  margin: 1px !important;
}
</style>
