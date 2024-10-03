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
                <span><strong>{{ $t('moduleBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model.trim="moduleBarcode"
                @change="verifyBarcode()">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-card class="pa-1" v-if="Object.keys(torqueMasterDataArr).length">
                  <v-card-title>
                    <h3>{{$t('torqueing')}}</h3>
                    </v-card-title>
                  <v-divider></v-divider>
                  <v-col class="pa-1" v-for="(item, key) in torqueMasterDataArr" v-bind:key="key">
                  <v-col class="pa-0" v-if="item
                  && item.totalnooftorque
                  && item.totalnooftorque !== 0"
                    cols="12" md="12" sm="12">
                      <Torqueing
                      :nominalTorque=item.nominaltorque
                      :gunname=item.gunname
                      :title="$t('torqueing')"
                      :torqueingSuccess=item.successTorque
                      :torqueingTotal=item.totalnooftorque
                      :torqueingError=item.errorTorque></Torqueing>
                    </v-col>
                  </v-col>
              </v-card>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="sopList"></Sop>
                <v-row class="ma-4">
                <v-btn class="text-none ml-4" color="secondary"
                :disabled="!moduleBarcode"
                @click="saveData">
                  {{ $t('save') }}
                </v-btn>
                </v-row>
              </v-col>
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
import Torqueing from './Torqueing.vue';
import Sop from '../../../../ui-components/widgets/sop/Sop.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-module-assembly',
  components: {
    Torqueing,
    Sop,
    Dialog,
  },
  data() {
    return {
      model: '',
      moduleBarcode: '',
      torqueMasterData: [],
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      torqueNotOKAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      sopList: [],
      plan: {},
      dialog: false,
      totalScrews: 0,
      packDetails: {},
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
      this.socket.on('update_torque', (data) => {
        if (data.linename === this.linename && this.torqueMasterDataArr[data.gunname]) {
          if (data.status === 'disconnected') {
            console.log(`${data.gunname} - DC Tool Disconnected!!!`);
            return;
          }
          if (this.torqueMasterDataArr[data.gunname]) {
            const { noOfScrew } = this.torqueMasterDataArr[data.gunname];
            if (this.moduleBarcode && noOfScrew
            < this.torqueMasterDataArr[data.gunname].totalnooftorque) {
              const {
                maxtorque, mintorque, parametername,
              } = this.torqueMasterDataArr[data.gunname].torque;
              const torqueKey = parametername.concat('', noOfScrew);
              const obj = {
                ...this.cellScanningPlanDetails,
                linename: this.linename,
                machinename: this.machinename,
                lineplanid: this.plan.lineplanid,
                planid: this.plan.planid,
                parametername: torqueKey,
                mintorque: +mintorque,
                maxtorque: +maxtorque,
                value: data.peaktorque,
                peakangle: data.peakangle,
                cycleresult: data.cycleresult,
                peaktorque: data.peaktorque,
                torqueresult: data.torqueresult,
                angleresult: data.angleresult,
                cycletime: data.cycletime,
                torquehighlimit: data.torquehighlimit,
                torquelowlimit: data.torquelowlimit,
                gunname: data.gunname,
                modulename: this.packDetails.modulename,
                barcode: this.packDetails.packbarcodestring,
                modulebarcode: this.moduleBarcode,
                packbarcode: this.packDetails.packbarcodestring,
                assetid: this.plan.assetid,
                timestamp: new Date().getTime(),
                operatorname: this.selectedOperator.operatorname,
                operatorcode: this.selectedOperator.operatorcode,
                nominaltorque: this.torqueMasterDataArr[data.gunname].nominaltorque,
                torqueingtime: data.timestamp || new Date().valueOf(),
              };
              if (data.anglelowlimit) {
                obj.anglelowlimit = data.anglelowlimit;
              }
              if (data.anglehighlimit) {
                obj.anglehighlimit = data.anglehighlimit;
              }
              obj[torqueKey] = data.peaktorque;
              // TODO Add logic based in cycleresult, torqueresult, angleresult
              if (data.cycleresult === 'P' && data.torqueresult === 'P' && data.angleresult === 'P') {
                this.torqueMasterDataArr[data.gunname].successTorque += 1;
                this.torqueMasterDataArr[data.gunname].noOfScrew += 1;
                obj.torquestatus = 'OK';
                this.torqueAllData.push(obj);
              } else {
                obj.torquestatus = 'NOTOK';
                this.torqueNotOKAllData.push(obj);
                this.torqueMasterDataArr[data.gunname].errorTorque += 1;
              }
            }
          }
        }
      });
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('user', ['me']),
    ...mapState('batteryModuleAssembly', ['loading', 'planning', 'torque',
      'previousMachineStatus', 'sopImages', 'packBarcode']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'sendBarcodeScanEvent', 'getLoginUserNameID']),
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('batteryModuleAssembly', ['setLoading']),
    ...mapActions('batteryModuleAssembly', ['fetchInProgressPlanList',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'saveAllTorqueData',
      'checkPreviousMachineStatus', 'fetchSOPLink', 'getImage', 'fetchPackBarcode']),
    skipClick() {
    },
    async verifyBarcode() {
      if (!this.moduleBarcode) {
        return;
      }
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
          barcode: this.moduleBarcode,
          startdate,
        });
        if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
          // OK or BYPASS
          const result = await this.getCellScanningBarcodeData(
            {
              elementName: 'barcodedata', key: 'modulebarcode', barcode: this.moduleBarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
            },
          );
          if (!result) {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Module is not processed on cell scanning',
            });
          } else {
            this.cellScanningPlanDetails = result;
            this.model = this.cellScanningPlanDetails.model;
            this.cellScanningPlanDetails.machinename = this.machinename;
            this.fetchSOPImages(result);
            this.getModuleTorque();
          }
        } else {
          this.isPreviousMachineOk = '';
          this.setAlert({
            show: true,
            type: 'error',
            message: `Module is invalid in previous machine ${previousmachinename}`,
          });
        }
      } else {
        const result = await this.getCellScanningBarcodeData({
          elementName: 'barcodedata', key: 'modulebarcode', barcode: this.moduleBarcode, moduleKey: 'moduledescription', moduledescription: this.plan.moduledescription,
        });
        if (!result) {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Module is not processed on cell scanning',
          });
        } else {
          this.cellScanningPlanDetails = result;
          this.model = this.cellScanningPlanDetails.model;
          this.cellScanningPlanDetails.machinename = this.machinename;
          this.fetchSOPImages(result);
          this.getModuleTorque();
        }
      }
    },
    async saveData() {
      if (this.torqueAllData.length >= this.totalScrews) {
        if (this.torqueAllData.length) {
          await this.saveAllTorqueData(this.torqueAllData);
        }
        if (this.torqueNotOKAllData.length) {
          await this.saveAllTorqueData(this.torqueNotOKAllData);
        }
        this.endTime = new Date().valueOf();
        const duration = this.endTime - this.startTime;
        let payload = {};
        payload = {
          ...this.cellScanningPlanDetails,
          starttime: this.startTime,
          endtime: this.endTime,
          duration,
          planid: this.plan.planid,
          lineplanid: this.plan.lineplanid,
          machinename: this.plan.machinename,
          assetid: this.plan.assetid,
          linename: this.plan.linename,
          qualityresult: 'OK',
          modulename: this.packDetails.modulename,
          modulebarcode: this.moduleBarcode,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        payload = { ...payload, ...this.torqueData };
        const response = await this.saveBatteryPackAssemblyData(payload);
        if (response) {
          this.moduleBarcode = '';
          this.torqueData = {};
          this.torqueAllData = [];
          this.torqueNotOKAllData = [];
          this.noOfScrew = 0;
          this.successTorque = 0;
          this.errorTorque = 0;
          this.torqueMasterDataArr = [];
          this.packDetails = {};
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
      } else {
        // all screws not tightened
        this.setAlert({
          show: true,
          type: 'error',
          message: 'SCREWS_NOT_TIGHTEN',
        });
      }
    },
    async getModuleTorque() {
      await this.fetchPackBarcode(this.moduleBarcode);
      this.packDetails = this.packBarcode;
      await this.fetchTorqueData({
        plan: this.cellScanningPlanDetails,
        modulename: this.packDetails.modulename,
      });
      this.torqueAllData = [];
      this.torqueNotOKAllData = [];
      const torqueList = {};
      this.totalScrews = 0;
      for (let i = 0; i < this.torque.length; i += 1) {
        if (!torqueList[this.torque[i].gunname]) {
          torqueList[this.torque[i].gunname] = {};
          torqueList[this.torque[i].gunname].torque = this.torque[i];
          torqueList[this.torque[i].gunname].totalnooftorque = +this.torque[i].totalnooftorque;
          torqueList[this.torque[i].gunname].gunname = this.torque[i].gunname;
          torqueList[this.torque[i].gunname].nominaltorque = this.torque[i].nominaltorque;
          torqueList[this.torque[i].gunname].noOfScrew = 0;
          torqueList[this.torque[i].gunname].successTorque = 0;
          torqueList[this.torque[i].gunname].errorTorque = 0;
          this.totalScrews += +this.torque[i].totalnooftorque;
        }
      }
      this.torqueMasterDataArr = torqueList;
      const payload = {
        linename: this.linename,
        machinename: this.machinename,
        model: this.model,
        modulename: this.packDetails.modulename,
      };
      await this.sendBarcodeScanEvent({ socketEventName: 'scannedbarcode', payload });
    },
    async fetchSOPImages(plan) {
      this.isLoad = true;
      await this.fetchSOPLink(plan);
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
      this.sopList = sops;
      if (this.sopList) {
        this.isLoad = false;
      }
    },
  },
};
</script>
