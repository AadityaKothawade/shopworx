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
                <strong>{{ $t('batteryPackAssemblyStn2') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('packBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="packbarcode" @change="validatePreviousMachine()">
                </v-text-field>
                <span><strong>{{ $t('trayBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="traybarcode" @change="getTrayDetails()">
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
  mapMutations,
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
      packbarcode: '',
      traybarcode: '',
      childPartMasterData: [],
      childPartData: [],
      torqueMasterData: [],
      torqueData: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      imageList: [
        'https://images.ctfassets.net/yadj1kx9rmg0/wtrHxeu3zEoEce2MokCSi/cf6f68efdcf625fdc060607df0f3baef/quwowooybuqbl6ntboz3.jpg',
        'https://reqres.in/img/faces/8-image.jpg',
      ],
      plan: {},
      dialog: false,
      dayThreshold: 10,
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
    ...mapState('batteryPackAssemblyStn2', ['loading', 'planning', 'childpart', 'torque', 'trayDetails',
      'previousMachineStatus']),
  },
  methods: {
    ...mapActions('batteryPackAssemblyStn2', ['fetchInProgressPlanList', 'fetchChildPartData',
      'fetchTorqueData', 'saveBatteryPackAssemblyData', 'saveAllTorqueData', 'fetchTrayDetails',
      'checkPreviousMachineStatus']),
    ...mapMutations('helper', ['setAlert']),

    skipClick() {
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
        packbarcode: this.packbarcode,
        trayBarcode: this.traybarcode,
      };
      this.childPartData.forEach((element) => {
        const key = (element.key.split(' ').join('')).toLowerCase();
        payload[key] = element.value;
      });
      payload = { ...payload, ...this.torqueData };
      await this.saveBatteryPackAssemblyData(payload);
    },
    async validatePreviousMachine() {
      const {
        previousmachinename, barcodekey, elementname,
      } = this.machineDetails;
      await this.checkPreviousMachineStatus({
        elementName: elementname,
        machinename: previousmachinename,
        key: barcodekey,
        barcode: this.packbarcode,
      });
      if (this.previousMachineStatus) {
        // pack is ok in last station
      } else {
        this.isPreviousMachineOk = '';
        this.setAlert({
          show: true,
          type: 'error',
          message: `Pack is invalid in previous machine ${previousmachinename}`,
        });
      }
    },
    async getTrayDetails() {
      await this.fetchTrayDetails({
        machinename: this.machinename,
        traybarcode: this.traybarcode,
        dayThreshold: this.dayThreshold,
      });
      if (this.trayDetails.traybarcode) {
        // set child part details here
      } else {
        // invalid tray
      }
    },
  },
};
</script>
