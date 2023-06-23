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
                outlined dense v-model="moduleBarcode"
                @change="getModuleTorque()">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col class="pb-0">
                <v-col v-for="(item, key) in torqueMasterDataArr" v-bind:key="key">
                  <v-row>
                 <v-col v-if="item
                 && item.torque
                 && item.torque.length !== 0"
                  cols="12" md="6" sm="6">
                    <Torqueing :gunname=item.gunname
                    :title="$t('torqueing')"
                    :torqueingSuccess=item.successTorque
                    :torqueingTotal=item.torque.length
                    :torqueingError=item.errorTorque></Torqueing>
                  </v-col>
                </v-row>
              </v-col>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="imageList"></Sop>
                <v-row class="ma-4">
                <v-btn class="text-none ml-4" color="secondary" :disabled="!moduleBarcode"
                @click="doneClick">
                  {{ $t('done') }}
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
} from 'vuex';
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
      moduleBarcode: '',
      torqueMasterData: [],
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      imageList: [],
      plan: {},
      dialog: false,
    };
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
      this.socket = socketioclient.connect('http://10.9.8.82');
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
            if (this.moduleBarcode
            && noOfScrew
            < this.torqueMasterDataArr[data.gunname].torque.length) {
              const {
                maxtorque, mintorque, parametername,
              } = this.torqueMasterDataArr[data.gunname].torque[noOfScrew];
              const obj = {
                linename: this.linename,
                machinename: this.machinename,
                customer: this.plan.customer,
                model: this.plan.model,
                variant: this.plan.variant,
                lineplanid: this.plan.lineplanid,
                planid: this.plan.planid,
                parametername,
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
                barcode: this.moduleBarcode,
                assetid: this.plan.assetid,
                timestamp: new Date().getTime(),
                torquestatus: (data.peaktorque >= +mintorque && data.peaktorque < +maxtorque) ? 'OK' : 'NG',
              };
              obj[obj.parametername] = data.peaktorque;
              if (data.peaktorque >= +mintorque && data.peaktorque < +maxtorque) {
                this.torqueMasterDataArr[data.gunname].successTorque += 1;
              } else {
                this.torqueMasterDataArr[data.gunname].errorTorque += 1;
              }
              this.torqueMasterDataArr[data.gunname].noOfScrew += 1;
              this.torqueAllData.push(obj);
            }
          }
        }
      });
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('batteryModuleAssembly', ['loading', 'planning', 'torque',
      'previousMachineStatus']),
  },
  methods: {
    ...mapActions('batteryModuleAssembly', ['fetchInProgressPlanList',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'saveAllTorqueData',
      'checkPreviousMachineStatus']),
    skipClick() {
    },
    async verifyBarcode() {
      const {
        previousmachinename, barcodekey, elementname,
      } = this.machineDetails;
      await this.checkPreviousMachineStatus({
        elementName: elementname,
        machinename: previousmachinename,
        key: barcodekey,
        barcode: this.moduleBarcode,
      });
      if (this.previousMachineStatus && this.previousMachineStatus.qualityresult) {
        // OK or BYPASS
        this.getModuleTorque();
      } else {
        this.isPreviousMachineOk = '';
        this.setAlert({
          show: true,
          type: 'error',
          message: `Pack is invalid in previous machine ${previousmachinename}`,
        });
      }
    },
    async doneClick() {
      await this.saveAllTorqueData(this.torqueAllData);
      let payload = {};
      payload = {
        planid: this.plan.planid,
        lineplanid: this.plan.lineplanid,
        customer: this.plan.customer,
        model: this.plan.model,
        variant: this.plan.variant,
        machinename: this.plan.machinename,
        assetid: this.plan.assetid,
        linename: this.plan.linename,
        qualityresult: 'OK',
        modulebarcode: this.moduleBarcode,
      };
      payload = { ...payload, ...this.torqueData };
      await this.saveBatteryPackAssemblyData(payload);
      this.moduleBarcode = '';
      this.torqueData = {};
      this.torqueAllData = [];
      this.noOfScrew = 0;
      this.successTorque = 0;
      this.errorTorque = 0;
      this.torqueMasterDataArr = [];
    },
    async getModuleTorque() {
      await this.fetchTorqueData({
        machinename: this.machinename, modulename: this.moduleBarcode,
      });
      const torqueList = {};
      for (let i = 0; i < this.torque.length; i += 1) {
        if (!torqueList[this.torque[i].gunname]) {
          torqueList[this.torque[i].gunname] = {};
          torqueList[this.torque[i].gunname].torque = [this.torque[i]];
          torqueList[this.torque[i].gunname].gunname = this.torque[i].gunname;
          torqueList[this.torque[i].gunname].noOfScrew = 0;
          torqueList[this.torque[i].gunname].successTorque = 0;
          torqueList[this.torque[i].gunname].errorTorque = 0;
        } else {
          torqueList[this.torque[i].gunname].torque.push(this.torque[i]);
        }
      }
      this.torqueMasterData = this.torque;
      this.torqueMasterDataArr = torqueList;
    },
  },
};
</script>
