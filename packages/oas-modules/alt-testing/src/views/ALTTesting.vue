<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <div>
        <v-row>
          <v-col cols="3" md="2" sm="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense @change="getALTMaster" v-model="batteryPackBarCode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('altLabel') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col>
                <v-row>
                  <v-col cols="12" md="8" sm="12">
                    <ALTTestResult :title="$t('altTesting')" :buttonText="$t('startTest')"
                    :altMasterData="altmasters" :testResult="isTestPassed"
                    @buttonClick="startTest"/>
                  </v-col>
                  <v-col v-if="torqueMasterData.length !== 0" cols="12" md="4" sm="12">
                    <Torqueing :title="$t('torqueing')" :torqueingSuccess=successTorque
                    :torqueingTotal=torqueMasterData.length :torqueingError=errorTorque></Torqueing>
                  </v-col>
                </v-row>
                <ALTTestPhotos class="mt-4" :title="$t('photos')"
                :imageList="imageList" :buttonText="$t('refresh')"
                :isLoad=isLoad
                @buttonClick="refreshData"/>
                <v-btn class="text-none mt-4" color="secondary" @click="saveData(true)"
                :disabled="!isTestPassed">
                  {{ $t('save') }}
                </v-btn>
                <v-btn class="text-none mt-4 ml-4" color="red" @click="saveData(false)"
                :disabled="!isFail">
                  {{ $t('fail') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
        <div id="print" class="d-none d-print-block">
          <table>
            <tr>
              <td style="font-size: 20px;">
                <b v-if="isTestPassed == false">AIR FAIL</b>
                <b v-if="isTestPassed == true">AIR OK</b>
              </td>
              <td style="font-size: 20px;">
                <b>{{ currentDate }}</b>
              </td>
              <td style="text-align: center; font-size: 20px;">
                <b>{{ currentTime }}</b>
              </td>
            </tr>
            <tr>
              <td style="font-size: 17px;">
                PACK NO
              </td>
              <td colspan = "2" style="font-size: 17px;">
                <b>{{ batteryPackBarCode }}</b>
              </td>
            </tr>
            <tr>
              <td style="font-size: 17px;">
                PACK NAME
              </td>
              <td colspan = "2"  style="font-size: 17px;">
                <b>{{ plan.moduledescription }}</b>
              </td>
            </tr>
            <tr>
              <td style="font-size: 20px;">
                BODY
              </td>
              <td style="text-align: center; font-size: 20px;">
                COOLANT
              </td>
              <td style="text-align: center; font-size: 20px;">
                STATION
              </td>
            </tr>
            <tr>
              <td style="font-size: 20px;">
               <b>{{ bodyTestValue }}</b>
              </td>
              <td style="text-align: center; font-size: 20px;">
                <b>{{ coolantTestValue }}</b>
              </td>
              <td style="text-align: center; font-size: 20px;">
               <b>{{ machinename }}</b>
              </td>
            </tr>
          </table>
        </div>
        </div>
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
import Printd from 'printd';
import socketioclient from 'socket.io-client';
import ALTTestResult from './ALTTestResult.vue';
import ALTTestPhotos from './ALTTestPhotos.vue';
import Torqueing from './Torqueing.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'alt-testing',
  components: {
    ALTTestResult,
    ALTTestPhotos,
    Torqueing,
    Dialog,
  },
  data() {
    return {
      linename: null,
      batteryPackBarCode: '',
      isTestPassed: null,
      altmasters: [],
      imageList: [],
      isFail: false,
      socketDataCounter: 0,
      plan: {},
      dialog: false,
      isLoad: false,
      torqueMasterData: [],
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      currentDate: '',
      currentTime: '',
      bodyTestValue: '',
      coolantTestValue: '',
      tableStyle: `
      td {
        padding: 4px;
      }`,
    };
  },
  mounted() {
    this.print = new Printd();
  },
  async created() {
    this.machinename = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    this.machineDetails = JSON.parse(localStorage.getItem('selectedMachineDetails'));
    const response = await this.fetchInProgressPlanList({
      machinename: this.machinename, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      await this.fetchTorqueData(this.machinename);
      this.torqueMasterData = this.torque;
      this.socket = socketioclient.connect('http://');
      this.socket.on('connect', () => {
        console.log('Connect');
      });
      this.socket.on('update_alttest', (data) => {
        if (data.linename === this.linename && this.batteryPackBarCode !== ''
          && this.plan.moduledescription.toLowerCase().includes(data.modelname.toLowerCase())) {
          this.socketDataCounter += 1;
          const objIndex = this.altmasters.findIndex(
            ((obj) => (obj.parametername === data.testtype)),
          );
          if (objIndex > -1) {
            const obj = this.altmasters[objIndex];
            obj.physicalValue = data.testvalue;
            // (obj.minvalue <= data.value && data.value < obj.maxvalue);
            obj.isValid = data.testresult === 'OK';
            obj.unit = data.unit;
            this.altmasters[objIndex] = obj;
            this.altmasters = [...this.altmasters];
            if (this.socketDataCounter >= this.altmasters.length
            || data.testresult !== 'OK') {
              this.isTestPassed = true;
              this.altmasters.every((item) => {
                if (!item.isValid) {
                  this.isTestPassed = false;
                  this.isFail = true;
                  return false;
                }
                return true;
              });
            }
          }
        }
      });
      this.socket.on('update_torque', (data) => {
        if (this.noOfScrew < this.torqueMasterData.length) {
          const maxTorque = this.torqueMasterData[this.noOfScrew].maxtorque;
          const minTorque = this.torqueMasterData[this.noOfScrew].mintorque;
          const physicalKey = this.torqueMasterData[this.noOfScrew].parametername;
          this.torqueAllData.push({
            linename: this.linename,
            machinename: this.machinename,
            customer: this.plan.customer,
            model: this.plan.model,
            variant: this.plan.variant,
            lineplanid: this.plan.lineplanid,
            planid: this.plan.planid,
            parametername: physicalKey,
            mintorque: minTorque,
            maxtorque: maxTorque,
            value: data.torque,
            torquestatus: (data.torque >= minTorque && data.torque < maxTorque) ? 'OK' : 'NG',
            sequence: this.noOfScrew + 1,
            assetid: this.plan.assetid,
            timestamp: new Date().getTime(),
          });
          if (data.torque >= minTorque && data.torque < maxTorque) {
            this.successTorque += 1;
          } else {
            this.errorTorque += 1;
          }
          this.noOfScrew += 1;
        }
      });
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('altTesting', ['loading', 'altMasters', 'planning', 'altImages', 'torque',
      'previousMachineStatus']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('altTesting', ['fetchALTMasters', 'saveALTTestingRecordsData',
      'fetchInProgressPlanList',
      'fetchALTImagesLink', 'getImage', 'fetchTorqueData']),
    async saveData(isPassed) {
      await this.saveAllTorqueData(this.torqueAllData);
      const payloadList = [];
      this.altmasters.forEach((item) => {
        if (item.isValid !== undefined) {
          payloadList.push({
            planid: this.plan.planid,
            lineplanid: this.plan.lineplanid,
            customer: this.plan.customer,
            model: this.plan.model,
            variant: this.plan.variant,
            machinename: this.plan.machinename,
            assetid: this.plan.assetid,
            linename: this.plan.linename,
            batterypackbarcode: this.batteryPackBarCode,
            parametername: item.parametername,
            parametervalue: item.physicalValue,
            expectedvaluerange: item.expectedvaluerange,
            minvalue: item.minvalue,
            maxvalue: item.maxvalue,
            unit: item.unit,
            status: item.isValid ? 'OK' : 'NG',
            alttestresult: isPassed ? 'ALT Test Passed' : 'ALT Test Failed',
            timestamp: new Date().getTime(),
            parameterdescription: item.parameterdescription,
          });
        }
      });
      const response = await this.saveALTTestingRecordsData({ payload: payloadList });
      if (response) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'Successfully data update',
        });
        this.batteryPackBarCode = '';
        this.isTestPassed = null;
        this.isFail = false;
        this.socketDataCounter = 0;
        this.altmasters = [];
        this.imageList = [];
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: response.error,
        });
      }
    },
    async getALTMaster() {
      await this.fetchALTMasters({
        linename: this.linename,
        batterypackbarcode: this.batteryPackBarCode,
      });
      this.altmasters = await this.setALTMaster(this.altMasters);
    },
    printData() {
      this.altmasters.forEach((obj) => {
        if (obj.parametername === 'Coolant') {
          this.coolantTestValue = `${obj.physicalValue} ${obj.unit}`;
        } else if (obj.parametername === 'Body') {
          this.bodyTestValue = `${obj.physicalValue} ${obj.unit}`;
        }
      });
      const current = new Date();
      this.currentDate = `${(current.getDate()) > 9 ? '' : '0'}${current.getDate()}-${(current.getMonth() + 1) > 9 ? '' : '0'}${current.getMonth() + 1}-${current.getFullYear()}`;
      this.currentTime = `${(current.getHours()) > 9 ? '' : '0'}${current.getHours()}:${(current.getMinutes()) > 9 ? '' : '0'}${current.getMinutes()}:${(current.getSeconds()) > 9 ? '' : '0'}${current.getSeconds()}`;
      setTimeout(() => this.print.print(document.getElementById('print'), [this.tableStyle]), 100);
    },
    startTest() {
    },
    async refreshData() {
      this.isLoad = true;
      await this.fetchALTImagesLink(this.batteryPackBarCode);
      const sops = [];
      if (this.altImages.length) {
        await Promise.all(this.altImages.map(async (d) => {
          const result = await this.getImage(d.downloadlink);
          const obj = {
            url: result,
            extension: d.extension,
          };
          sops.push(obj);
        }));
      }
      this.imageList = sops;
      if (this.imageList) {
        this.isLoad = false;
      }
    },
    setALTMaster(altmasterdata) {
      const altMasterData = [];
      altmasterdata.forEach((altItem) => {
        const altItemData = altItem;
        altItemData.expectedvaluerange = `${altItem.minvalue} ~ ${altItem.maxvalue}`;
        altMasterData.push(altItemData);
      });
      return altMasterData;
    },
  },
};
</script>
