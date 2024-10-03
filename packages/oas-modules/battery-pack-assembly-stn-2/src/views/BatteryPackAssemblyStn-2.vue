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
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model.trim="packbarcode" @change="verifyBarcode()">
                </v-text-field>
                <span><strong>{{ $t('trayBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense :disabled="!packbarcode"
                v-model.trim="traybarcode" @change="getTrayDetails()">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ model }}</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-card class="pa-1" v-if="packbarcode && Object.keys(torqueMasterDataArr).length">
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
                <v-card class="pa-1 mt-2" v-if="packbarcode && childPartData.length !== 0">
                  <v-card-title>
                    <h3>{{$t('childPart')}}</h3>
                    </v-card-title>
                  <v-divider></v-divider>
                    <v-col class="pa-0" v-if="childPartData.length !== 0" cols="12" md="12" sm="12">
                      <v-col class="pa-1" v-for="(item, key) in childPartData" v-bind:key="key">
                      <ChildPart :title="$t('childPart')"
                      :item="item"></ChildPart>
                      </v-col>
                    </v-col>
                </v-card>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="sopList"></Sop>
                <v-row class="ma-4">
                <v-btn class="text-none ml-4" color="secondary"
                :disabled="!packbarcode"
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
import ChildPart from './ChildPart.vue';
import Torqueing from './Torqueing.vue';
import Sop from '../../../../ui-components/widgets/sop/Sop.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-stn-1',
  components: {
    ChildPart,
    Torqueing,
    Sop,
    Dialog,
  },
  data() {
    return {
      model: '',
      packbarcode: '',
      traybarcode: '',
      childPartMasterData: [],
      childPartData: [],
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
      dayThreshold: 10,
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
        if (data.linename === this.linename) {
          if (data.status === 'disconnected') {
            console.log('DC Tool Disconnected!!!');
            return;
          }
          if (this.torqueMasterDataArr[data.gunname]) {
            const { noOfScrew } = this.torqueMasterDataArr[data.gunname];
            if (this.packbarcode && noOfScrew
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
                barcode: this.packbarcode,
                packbarcode: this.packbarcode,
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
    ...mapState('batteryPackAssemblyStn2', ['loading', 'planning', 'childpart', 'torque', 'trayDetails',
      'previousMachineStatus', 'sopImages']),
    ...mapState('helper', ['selectedSubAsset', 'selectedOperator', 'helperMachine']),
  },
  methods: {
    ...mapActions('helper', ['getHelperMachine', 'getBarcodeVerificationDayThreshold', 'getCellScanningBarcodeData', 'getLoginUserNameID']),
    ...mapActions('batteryPackAssemblyStn2', ['fetchInProgressPlanList', 'fetchChildPartData',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'fetchTrayDetails',
      'checkPreviousMachineStatus', 'saveBulkRecords', 'fetchSOPLink', 'getImage', 'updatedRecordsByQuery']),
    ...mapMutations('helper', ['setAlert']),
    skipClick() {
    },
    async saveChildPart() {
      const payload = {
        ...this.cellScanningPlanDetails,
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        machinename: this.plan.machinename,
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        packbarcode: this.packbarcode,
        operatorname: this.selectedOperator.operatorname,
        operatorcode: this.selectedOperator.operatorcode,
      };
      const childPartList = [];
      this.childPartData.forEach((element) => {
        const finalPayload = { ...{}, ...payload };
        finalPayload.childpartname = element.key;
        finalPayload.childpartcode = element.value;
        childPartList.push(finalPayload);
      });
      if (childPartList.length) {
        await this.saveBulkRecords({ payload: childPartList, elementName: 'childparts' });
      }
    },
    async saveAllTorqueData() {
      if (this.torqueAllData.length) {
        await this.saveBulkRecords({ payload: this.torqueAllData, elementName: 'torquedata' });
      }
      if (this.torqueNotOKAllData.length) {
        await this.saveBulkRecords({ payload: this.torqueNotOKAllData, elementName: 'torquedata' });
      }
    },
    validateAllTorque() {
      const result = this.torqueAllData.length >= this.totalScrews;
      if (!result) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ALL_SCREWS_NOT_TIGHTEN',
        });
      }
      return result;
    },
    validateAllChildPart() {
      let scannedChildPart = 0;
      this.childPartData.forEach((element) => {
        if (element.value) {
          scannedChildPart += 1;
        }
      });
      const result = this.childPartData.length === scannedChildPart;
      if (!result) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'ALL_CHILD_PART_NOT_SCANNED',
        });
      }
      return result;
    },
    async saveData() {
      this.endTime = new Date().valueOf();
      const duration = this.endTime - this.startTime;
      if (this.validateAllTorque() && this.validateAllChildPart()) {
        await this.saveAllTorqueData(this.torqueAllData);
        await this.saveChildPart();
        // update barcode in tray assembly data
        await this.updateTrayChildPart();
        await this.updateTrayTorqueData();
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
          packbarcode: this.packbarcode,
          operatorname: this.selectedOperator.operatorname,
          operatorcode: this.selectedOperator.operatorcode,
        };
        const response = await this.saveBatteryPackAssemblyData(payload);
        if (response) {
          this.packbarcode = '';
          this.traybarcode = '';
          this.torqueData = {};
          this.torqueAllData = [];
          this.torqueNotOKAllData = [];
          this.noOfScrew = 0;
          this.successTorque = 0;
          this.errorTorque = 0;
          this.torqueMasterDataArr = [];
          this.childPartData = [];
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
          console.log('Error in logging record');
        }
      }
    },
    async verifyBarcode() {
      if (!this.packbarcode) {
        return;
      }
      this.model = '';
      this.startTime = new Date().valueOf();
      // TODO Enable this logic
      const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
      const {
        previousmachinename, barcodekey, elementname,
      } = this.helperMachine;
      if (previousmachinename && barcodekey && elementname) {
        await this.checkPreviousMachineStatus({
          elementName: elementname,
          machinename: previousmachinename,
          key: barcodekey,
          barcode: this.packbarcode,
          startdate,
        });
        if (this.previousMachineStatus) {
          // pack is ok in last station
          const result = await this.getCellScanningBarcodeData(
            {
              elementName: 'barcodedata',
              key: 'packbarcode',
              barcode: +this.packbarcode,
              moduleDesc: this.plan.moduledescription,
            },
          );
          if (!result) {
            this.setAlert({
              show: true,
              type: 'error',
              message: 'Pack is not processed on cell scanning',
            });
          } else {
            this.cellScanningPlanDetails = result;
            this.model = this.cellScanningPlanDetails.model;
            this.cellScanningPlanDetails.machinename = this.machinename;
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
        const result = await this.getCellScanningBarcodeData(
          {
            elementName: 'barcodedata',
            key: 'packbarcode',
            barcode: +this.packbarcode,
            moduleKey: 'moduledescription',
            moduledescription: this.plan.moduledescription,
          },
        );
        if (!result) {
          this.setAlert({
            show: true,
            type: 'error',
            message: 'Pack is not processed on cell scanning',
          });
        } else {
          this.cellScanningPlanDetails = result;
          this.model = this.cellScanningPlanDetails.model;
          this.cellScanningPlanDetails.machinename = this.machinename;
        }
      }
    },
    async getTrayDetails() {
      if (!this.traybarcode) {
        return;
      }
      await this.fetchTrayDetails({
        machinename: this.machinename,
        traybarcode: this.traybarcode,
        dayThreshold: this.dayThreshold,
      });
      if (this.trayDetails && this.trayDetails.traybarcode && this.trayDetails.traybarcode !== 'NOTOK') {
        // set child part details here
        this.getModuleTorque();
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Tray barcode not processed on Tray Assembly Station',
        });
      }
    },
    async getModuleTorque() {
      await this.fetchSOPImages(this.cellScanningPlanDetails);
      await this.fetchTorqueData(this.cellScanningPlanDetails);
      await this.fetchChildPartData(this.cellScanningPlanDetails);
      this.childPartMasterData = this.childpart;
      this.childPartData = [];
      this.torqueAllData = [];
      this.torqueNotOKAllData = [];
      await this.childPartMasterData.forEach((element) => {
        this.childPartData.push({
          key: element.childpartname,
          value: '',
        });
      });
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
      };
      await this.sendBarcodeScanEvent({ socketEventName: 'scannedbarcode', payload });
    },
    async fetchSOPImages(plan = this.plan) {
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
    async updateTrayChildPart() {
      const payload = {
        packbarcode: this.packbarcode,
      };
      try {
        const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
        await this.updatedRecordsByQuery({
          elementName: 'childparts',
          traybarcode: this.trayDetails.traybarcode,
          payload,
          startdate,
        });
      } catch (ex) {
        console.log(`Exception in update Tray torque and child part data ${ex}`);
      }
    },
    async updateTrayTorqueData() {
      const payload = {
        packbarcode: this.packbarcode,
      };
      try {
        const startdate = getStartDate(new Date().valueOf(), this.dayThreshold || 10);
        await this.updatedRecordsByQuery({
          elementName: 'torquedata',
          traybarcode: this.trayDetails.traybarcode,
          payload,
          startdate,
        });
      } catch (ex) {
        console.log(`Exception in update Tray torque and child part data ${ex}`);
      }
    },
  },
};
</script>
