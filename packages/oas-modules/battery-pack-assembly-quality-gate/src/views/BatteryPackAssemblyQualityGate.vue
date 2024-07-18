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
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model.trim="barcode" @change="verifyBarcode()">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
                <!-- <div class="mt-4"><span><strong>
                  {{ $t('sendtoplateeatching') }}
                </strong></span></div>
                <v-btn class="text-none mt-2" color="secondary"
                :disabled="!barcode" @click="printData">
                  {{ $t('print') }}
                </v-btn>
                -->
              </v-col>
            </v-row>
          </v-col>
          <v-col v-if="barcode" cols="12" md="10" sm="8">
            <v-row class="ml-4 mr-4 mt-4" v-if="isPreviousMachineOk">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              @handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row class="ml-2" v-if="isPreviousMachineOk">
              <v-col>
                <v-row>
                  <Checklist
                  :key="selectedItem._id" :indexRef='selectedItem.modulename'
                  :barcode="isPreviousMachineOk"
                  @saveData="saveQualityGateResult" @submitData="submitQualityGate"
                  :defectItems="defectList"
                  :defectLoading="defectLoading"
                  :packAssemblyRowItems="packAssemblyRowItems"></Checklist>
                </v-row>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
      <div id="print" class="d-none d-print-block">
      <div class="qr">
        <qr-code :text="batterypackbarcode" :size=50></qr-code>
      </div>
      <div class="br">
        <Barcode :value="batterypackbarcode" :width=1.1 :height=50></Barcode>
      </div>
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
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import Checklist from '../../../../ui-components/widgets/checklist/Checklist.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'quality-gate',
  components: {
    MenuButton,
    Checklist,
    Dialog,
    Barcode,
  },
  data() {
    return {
      model: '',
      customer: '',
      moduleList: [],
      selectedItem: {},
      packAssemblyRowItems: [],
      barcode: '',
      plan: {},
      dialog: false,
      machinename: null,
      isPreviousMachineOk: '',
      batterypackbarcode: '',
      defectData: [],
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
    await this.getHelperMachine({ elementName: 'machine', machinename: this.machinename, linename: this.linename });
    const dayThreshold = await this.getBarcodeVerificationDayThreshold({ elementName: 'barcodeverificationdaythreshold' });
    this.dayThreshold = dayThreshold.day || 10;
    this.loggedInUserDetails = await this.getLoginUserNameID(this.me.user);
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      this.resetCheckList();
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('calendar', ['businessTime']),
    ...mapState('batteryPackAssemblyQualityGate', ['loading', 'planning', 'checkmaster',
      'previousMachineStatus', 'submitedResult', 'savedCheckListData',
      'defectList', 'defectLoading',
      'barcodeDefination', 'batteryPackMaster', 'latestBatteryPackBarcode']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapActions('batteryPackAssemblyQualityGate', ['fetchInProgressPlanList', 'fetchCheckmaster',
      'saveCheckList', 'updateCheckList', 'submitCheckmaster', 'fetchDefects', 'createDefect', 'fetchDefectdata',
      'fetchQualityGateResult', 'checkPreviousMachineStatus', 'fetchCheckListData',
      'clearSavedCheckList', 'updateCheckListStatusToSubmit', 'fetchBatteryPackMaster',
      'createBatteryPackBarcode', 'fetchLatestBatteryPackBarcode', 'fetchBarcodeDefination']),
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('calendar', ['getBusinessTime']),
    async verifyBarcode() {
      if (!this.barcode) {
        return;
      }
      await this.fetchDefects(this.machinename);
      this.defectData = await this.fetchDefectdata(this.barcode);
      this.model = '';
      this.customer = '';
      this.startTime = new Date().valueOf();
      this.moduleList = [];
      this.clearSavedCheckList();
      this.resetCheckList(true);
      this.isPreviousMachineOk = '';
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      this.newBarcode = this.barcode;
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode: this.barcode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          const result = await this.getCellScanningBarcodeData({
            elementName: 'barcodedata', key: 'packbarcode', barcode: +this.barcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
          });
          if (!result) {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Pack is not processed on cell scanning',
            });
          } else {
            this.cellScanningPlanDetails = result;
            this.model = this.cellScanningPlanDetails.model;
            this.customer = this.cellScanningPlanDetails.customer;
            this.cellScanningPlanDetails.machinename = this.machinename;
            await this.fetchQualityGateResult({
              machinename: this.machinename, key: 'barcode', barcode: this.barcode, startdate,
            });
            this.checkAlreadySubmitOrNot();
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
        const result = await this.getCellScanningBarcodeData({
          elementName: 'barcodedata', key: 'packbarcode', barcode: +this.barcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
        });
        if (!result) {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Pack is not processed on cell scanning',
          });
        } else {
          this.cellScanningPlanDetails = result;
          this.model = this.cellScanningPlanDetails.model;
          this.customer = this.cellScanningPlanDetails.customer;
          this.cellScanningPlanDetails.machinename = this.machinename;
          await this.fetchQualityGateResult({
            machinename: this.machinename, key: 'barcode', barcode: this.barcode, startdate,
          });
          this.checkAlreadySubmitOrNot();
        }
      }
    },
    /** Temp fun without validation */
    async withoutValidation() {
      this.isPreviousMachineOk = 'OK';
      await this.fetchCheckListData({
        machinename: this.machinename, barcode: this.barcode,
      });
      this.resetCheckList();
    },
    async checkAlreadySubmitOrNot() {
      await this.fetchCheckmaster(this.cellScanningPlanDetails);
      this.generateChecklistGroup();
      if (this.submitedResult && this.submitedResult.length && this.submitedResult[0].savestatus === 'Submit') {
        // do not allow to resubmit again
        await this.fetchCheckListData({
          machinename: this.machinename, barcode: this.barcode,
        });
        this.resetCheckList();
        this.isPreviousMachineOk = '';
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CheckList Already Submited',
        });
      } else {
        this.isPreviousMachineOk = 'OK';
        await this.fetchCheckListData({
          machinename: this.machinename, barcode: this.barcode,
        });
        this.resetCheckList();
      }
    },
    generateChecklistGroup() {
      if (this.checkmaster.length) {
        this.checkmaster.reduce((groupList, item) => {
          const { group } = item;
          if (item.inputtype === 'Radio') {
            item.status = true;
          }
          if (!groupList[group]) {
            this.moduleList.push({ _id: group, modulename: group });
          }
          groupList[group] = groupList[group] ?? [];
          groupList[group].push(item);
          return groupList;
        }, {});
        [this.selectedItem] = this.moduleList;
      } else {
        console.log('Checklist not found');
      }
    },
    handleStationClick(item) {
      this.selectedItem = item;
      this.resetCheckList();
    },
    findQualityStatus() {
      let qulityStatus = true;
      this.packAssemblyRowItems.forEach((value) => {
        if (qulityStatus) {
          const itemStatus = this.findItemQualityStatus(value);
          qulityStatus = itemStatus;
        }
      });
      return qulityStatus;
    },
    findItemQualityStatus(value) {
      let qulityStatus = true;
      if (value.inputtype === 'Radio' && !value.status) {
        qulityStatus = false;
      }
      return qulityStatus;
    },
    async submitQualityGate() {
      this.endTime = new Date().valueOf();
      const duration = this.endTime - this.startTime;
      await this.saveQualityGateResult('Submit');
      await this.updateCheckListStatusToSubmit({ machinename: this.machinename, savestatus: 'Submit', barcode: this.barcode });
      const qulityStatus = this.findQualityStatus();
      const payload = {
        ...this.cellScanningPlanDetails,
        starttime: this.startTime,
        endtime: this.endTime,
        duration,
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        machinename: this.machinename,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        barcode: this.barcode,
        packbarcode: this.previousMachineStatus.packbarcode,
        qualityresult: qulityStatus ? 'OK' : 'NOTOK',
        savestatus: 'Submit',
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      };
      const apiStatus = await this.submitCheckmaster({ payload });
      if (apiStatus) {
        this.clearSavedCheckList();
        this.resetCheckList();
        this.barcode = '';
        this.isPreviousMachineOk = '';
        [this.selectedItem] = this.moduleList;
        this.resetCheckList();
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR',
        });
      }
    },
    async saveQualityGateResult(status) {
      status = !status ? 'Draft' : status;
      this.defectData = await this.fetchDefectdata(this.barcode);
      // const qulityStatus = this.findQualityStatus();
      const createCheckListPayload = [];
      const updateCheckListPayload = [];
      let apiStatus = false;
      const packAssemblyRowItems = this.packAssemblyRowItems.map(async (value) => {
        if (this.selectedItem.modulename === value.group || status === 'Submit') {
          const valueStatus = this.findItemQualityStatus(value);
          let inputValue = null;
          if (value.inputtype === 'Radio') {
            inputValue = valueStatus ? 'OK' : 'NG';
          } else {
            inputValue = value.status;
          }
          if (value._id) {
            const obj = await this.checkListPayload(value, inputValue, status);
            obj.id = value._id;
            updateCheckListPayload.push(obj);
          } else {
            createCheckListPayload.push(await this.checkListPayload(value, inputValue, status));
          }
        }
        return true;
      });
      await Promise.all(packAssemblyRowItems);
      if (updateCheckListPayload.length) {
        apiStatus = await this.updateCheckList(updateCheckListPayload);
      }
      if (createCheckListPayload.length) {
        apiStatus = await this.saveCheckList(createCheckListPayload);
      }
      if (apiStatus) {
        if (status === 'Submit') {
          // this.clearSavedCheckList();
        } else {
          await this.fetchCheckListData({
            machinename: this.machinename, barcode: this.barcode,
          });
        }
        // TODO Print QR/ Barcode
        // this.printData();
        this.resetCheckList();
        this.setAlert({
          show: true,
          type: 'success',
          message: 'CREATED_RECORD',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ERROR',
        });
      }
    },
    async generateBatteryPackBarcode() {
      await this.getBusinessTime();
      const {
        year, month,
      } = this.businessTime;
      /**
      await this.fetchLatestBatteryPackBarcode({
        linename: this.linename,
      });
      const latestBarcodeInfo = this.latestBatteryPackBarcode.batterypackno
        ? this.latestBatteryPackBarcode : { batterypackno: 0 };
      if (latestBarcodeInfo && latestBarcodeInfo.year
        && latestBarcodeInfo.year !== +year) {
        // generate new pack barcode from start of the year
        latestBarcodeInfo.batterypackno = 0;
      }
      let { batterypackno } = latestBarcodeInfo;
      batterypackno = +batterypackno + 1;
      let packNo = this.getNumber(6, +batterypackno);
      packNo = this.createPackNo(packNo);
      */
      const {
        drawingno, drawingversionno, companycode,
      } = this.plan;
      let monthyear = month < 10 ? `0${month}` : month;
      monthyear = monthyear.concat('', year.toString().slice(2, 4));
      const obj = {
        drawingno,
        drawingversionno,
        companycode,
        monthyear,
        batterypackno: this.newBarcode,
      };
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
        batterypackno: +this.newBarcode,
        batterypackbarcode: finalBatteryPackbarcode,
        assetid: this.plan.assetid,
      };
      this.batterypackbarcode = finalBatteryPackbarcode;
      await this.createBatteryPackBarcode(barcodePayload);
      setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 100);
    },
    async checkListPayload(value, inputValue, status) {
      const defect = value?.defect && value.defect.length ? value.defect : '';
      const payload = [];
      const defectPayload = [];
      if (defect) {
        let isDefectAvailable = false;
        // eslint-disable-next-line
        for (let i = 0; i < defect.length; i++) {
          // eslint-disable-next-line
          for (let j = 0; j < this.defectData.length; j++) {
            isDefectAvailable = false;
            // eslint-disable-next-line
            if (this.defectData[j].parameter === defect[i].parameter && this.defectData[j].defectname === defect[i].defectname) {
              isDefectAvailable = true;
              break;
            }
          }
          const obj = {
            machinename: this.machinename,
            key: 'packbarcode',
            customer: this.cellScanningPlanDetails.customer,
            model: this.cellScanningPlanDetails.model,
            variant: this.cellScanningPlanDetails.variant,
            barcode: this.barcode,
            packbarcode: this.previousMachineStatus.packbarcode,
            parameter: value.parameter,
            defectname: defect[i].defectname && defect[i].defectname === 'Others' ? value.other : defect[i].defectname,
            defectcode: defect[i].defectcode || '',
            type: defect[i].type || '',
            saveStatus: status,
            assetid: this.plan.assetid,
            linename: this.plan.linename,
          };
          if (defect[i]?.defectname === 'Others') {
            obj.other = defect[i]?.defectname;
          }
          if (!isDefectAvailable) {
            payload.push(obj);
          }
          defectPayload.push(obj);
        }
        if (payload.length) {
          await this.createDefect(payload);
        }
      }
      return {
        ...this.cellScanningPlanDetails,
        linename: this.plan.linename,
        machinename: this.machinename,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        checklisttype: value.checklisttype,
        parameter: value.parameter,
        standards: value.standards,
        group: value.group,
        acceptancecriteria: value.acceptancecriteria,
        value: inputValue,
        remark: value.remark,
        barcode: this.barcode,
        savestatus: status,
        assetid: this.plan.assetid,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
        defect: [...defectPayload],
      };
    },
    resetCheckList(isNew = false) {
      this.packAssemblyRowItems = [];
      this.newMaster = [];
      if (isNew) {
        this.checkmaster.forEach((value) => {
          const master = { ...this.deleteRawFields(value) };
          master.status = false;
          if (master.inputtype === 'Radio') {
            master.status = true;
          } else {
            master.status = '';
          }
          if (master.group === this.selectedItem.modulename) {
            this.packAssemblyRowItems.push({ ...master });
          }
        });
      } else {
        this.checkmaster.forEach((value) => {
          let master = { ...this.deleteRawFields(value) };
          delete master._id;
          for (let i = 0; i < this.savedCheckListData.length; i += 1) {
            const tempObj = this.savedCheckListData[i];
            if (tempObj.parameter === master.parameter) {
              const savedData = this.deleteRawFields(tempObj);
              master.status = false;
              if (master.inputtype === 'Radio') {
                if (savedData.value === 'OK') {
                  master.status = true;
                }
              } else {
                master.status = savedData.value || '';
              }
              master = { ...master, ...savedData };
              master.isData = true;
              break;
            }
          }
          if (master.group === this.selectedItem.modulename) {
            this.packAssemblyRowItems.push({ ...master });
          }
          if (master.isData) {
            this.newMaster.push(master);
          }
        });
      }
    },
    async printData() {
      await this.fetchBarcodeDefination(this.customer);
      await this.fetchBatteryPackMaster({ linename: this.linename });
      this.generateBatteryPackBarcode();
    },
    getNumber(maxChar = 6, current) {
      const currentLength = current.toString().length;
      let newString = '';
      let i = 0;
      while (i < (maxChar - currentLength)) {
        newString += '0';
        i += 1;
      }
      return newString.concat(current);
    },
    createPackNo(no) {
      for (let i = 0; i < this.batteryPackMaster.length; i += 1) {
        const temp = this.batteryPackMaster[i];
        const previous = this.batteryPackMaster[i - 1] ? this.batteryPackMaster[i - 1] : '';
        if (previous.lastpackno < +no && temp.firstpackno >= +no) {
          no = +temp.firstpackno;
          no = this.getNumber(6, +no);
        }
      }
      return no;
    },
    deleteRawFields(data) {
      delete data.date;
      delete data.linename;
      delete data.machinename;
      delete data.elementName;
      delete data.siteId;
      delete data.year;
      delete data.month;
      delete data.week;
      delete data.day;
      delete data.hour;
      delete data.shiftName;
      delete data.isBreak;
      delete data.breakName;
      delete data.isHoliday;
      delete data.holidayName;
      delete data.shiftHour;
      delete data.displayHour;
      delete data.hourlyBreakTime;
      delete data.hourlyAvailableTime;
      delete data.shiftBreakTime;
      delete data.shiftAvailableTime;
      delete data.elementId;
      delete data.customerId;
      delete data.userId;
      delete data.createdTimestamp;
      delete data.modifiedtimestamp;
      delete data.questions;
      return data;
    },
  },
};
</script>
