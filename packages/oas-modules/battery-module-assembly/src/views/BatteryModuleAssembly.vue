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
                <v-row>
                  <v-col v-if="torqueMasterData.length !== 0" cols="12" md="6" sm="6">
                    <Torqueing :title="$t('torqueing')" :torqueingSuccess=successTorque
                    :torqueingTotal=torqueMasterData.length :torqueingError=errorTorque></Torqueing>
                  </v-col>
                </v-row>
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
          if (this.moduleBarcode && this.noOfScrew < this.torqueMasterData.length) {
            const maxTorque = this.torqueMasterData[this.noOfScrew].maxtorque;
            const minTorque = this.torqueMasterData[this.noOfScrew].mintorque;
            const physicalKey = this.torqueMasterData[this.noOfScrew].parametername;
            this.torqueData[physicalKey] = data.peaktorque;
            this.torqueData[`${physicalKey}max`] = maxTorque;
            this.torqueData[`${physicalKey}min`] = minTorque;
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
              value: data.peaktorque,
              torquestatus: (data.peaktorque >= minTorque && data.peaktorque < maxTorque) ? 'OK' : 'NG',
              sequence: this.noOfScrew + 1,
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
            });
            if (data.peaktorque >= minTorque && data.peaktorque < maxTorque) {
              this.successTorque += 1;
            } else {
              this.errorTorque += 1;
            }
            this.noOfScrew += 1;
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
    },
    async getModuleTorque() {
      await this.fetchTorqueData({
        machinename: this.machinename, modulename: this.moduleBarcode,
      });
      const torqueList = {};
      for (let i = 0; i < this.torque.length; i += 1) {
        if (!torqueList[this.torque[i].gunname]) {
          torqueList[this.torque[i].gunname] = [this.torque[i]];
        }
        torqueList[this.torque[i].gunname].push(this.torque[i]);
      }
      this.torqueMasterData = this.torque;
    },
  },
};
</script>
