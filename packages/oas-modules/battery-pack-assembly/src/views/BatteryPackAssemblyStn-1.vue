<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card v-if="!dialog">
      <v-card-text>
        <v-row>
          <v-col cols="6" md="4" sm="6">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('batteryPackAssembly') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="packBarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.moduledescription }}</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row>
              <v-col class="pb-0">
                <v-row>
                  <v-col v-if="childPartData.length !== 0" cols="12" md="6" sm="6">
                    <ChildPart :title="$t('childPart')" :childPartData="childPartData"></ChildPart>
                  </v-col>
                  <v-col v-if="torqueMasterData.length !== 0" cols="12" md="6" sm="6">
                    <Torqueing :title="$t('torqueing')" :torqueingSuccess=successTorque
                    :torqueingTotal=torqueMasterData.length :torqueingError=errorTorque></Torqueing>
                  </v-col>
                </v-row>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="imageList"></Sop>
                <v-row class="ma-4">
                  <v-btn class="text-none" color="secondary" @click="skipClick">
                  {{ $t('skip') }}
                </v-btn>
                <v-btn class="text-none ml-4" color="secondary" @click="doneClick">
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
      packBarcode: '',
      childPartMasterData: [],
      childPartData: [],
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
      await this.fetchChildPartData(this.machinename);
      await this.fetchTorqueData(this.machinename);
      this.childPartMasterData = this.childpart;
      this.torqueMasterData = this.torque;
      await this.childPartMasterData.forEach((element) => {
        this.childPartData.push({
          key: element.childpartname,
          value: '',
        });
      });
      this.socket = socketioclient.connect('http://');
      this.socket.on('connect', () => {
        console.log('Connect');
      });
      this.socket.on('update_torque', (data) => {
        if (this.noOfScrew < this.torqueMasterData.length) {
          const maxTorque = this.torqueMasterData[this.noOfScrew].maxtorque;
          const minTorque = this.torqueMasterData[this.noOfScrew].mintorque;
          const physicalKey = this.torqueMasterData[this.noOfScrew].parametername;
          this.torqueData[physicalKey] = data.torque;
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
    ...mapState('batteryPackAssembly', ['loading', 'planning', 'childpart', 'torque']),
  },
  methods: {
    ...mapActions('batteryPackAssembly', ['fetchInProgressPlanList', 'fetchChildPartData',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'saveAllTorqueData']),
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
        barcode: this.barcode,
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
        packbarcode: this.packBarcode,
      };
      this.childPartData.forEach((element) => {
        const key = (element.key.split(' ').join('')).toLowerCase();
        payload[key] = element.value;
      });
      payload = { ...payload, ...this.torqueData };
      await this.saveBatteryPackAssemblyData(payload);
    },
    printData() {
    },
  },
};
</script>
