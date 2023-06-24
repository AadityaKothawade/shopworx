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
                outlined dense v-model="packBarcode"
                @change="getModuleTorque()">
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
          <v-col cols="12" md="10" sm="8">
            <v-row>
              <v-col style="width:100%">
                <v-card class="pa-1" v-if="Object.keys(torqueMasterDataArr).length">
                  <v-card-title>
                    <strong>{{$t('torqueing')}}</strong>
                    </v-card-title>
                  <v-divider></v-divider>
                <v-col v-for="(item, key) in torqueMasterDataArr" v-bind:key="key">
                 <v-col class="pa-0" v-if="item
                 && item.totalnooftorque
                 && item.totalnooftorque !== 0"
                  cols="12" md="12" sm="12">
                    <Torqueing :gunname=item.gunname
                    :title="$t('torqueing')"
                    :torqueingSuccess=item.successTorque
                    :torqueingTotal=item.totalnooftorque
                    :torqueingError=item.errorTorque></Torqueing>
                  </v-col>
                </v-col>
                </v-card>
                <v-card class="pa-1" v-if="childPartData.length !== 0">
                  <v-row>
                    <v-col v-if="childPartData.length !== 0" cols="12" md="12" sm="12">
                      <ChildPart :title="$t('childPart')"
                      :childPartData="childPartData"></ChildPart>
                    </v-col>
                  </v-row>
                </v-card>
                <Sop class="mt-4" :title="$t('sop')"
                :imageList="imageList"></Sop>
                <v-row class="ma-4">
                <v-btn class="text-none ml-4" color="secondary"
                :disabled="!packBarcode"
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
      torqueMasterDataArr: {},
      torqueData: {},
      torqueAllData: [],
      noOfScrew: 0,
      successTorque: 0,
      errorTorque: 0,
      imageList: [],
      plan: {},
      dialog: false,
      totalScrews: 0,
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
            if (this.packBarcode && noOfScrew
            < this.torqueMasterDataArr[data.gunname].totalnooftorque) {
              const {
                maxtorque, mintorque, parametername,
              } = this.torqueMasterDataArr[data.gunname].torque;
              const torqueKey = parametername.concat('', noOfScrew);
              const obj = {
                linename: this.linename,
                machinename: this.machinename,
                customer: this.plan.customer,
                model: this.plan.model,
                variant: this.plan.variant,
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
                barcode: this.packBarcode,
                assetid: this.plan.assetid,
                timestamp: new Date().getTime(),
                torquestatus: (data.peaktorque >= +mintorque && data.peaktorque < +maxtorque) ? 'OK' : 'NG',
              };
              obj[torqueKey] = data.peaktorque;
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
    ...mapState('batteryPackAssembly', ['loading', 'planning', 'childpart', 'torque']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapMutations('batteryPackAssembly', ['setLoading']),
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
    async saveData() {
      debugger;
      if (this.torqueAllData.length >= this.totalScrews) {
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
          modulebarcode: this.packBarcode,
        };
        payload = { ...payload, ...this.torqueData };
        this.childPartData.forEach((element) => {
          const key = (element.key.split(' ').join('')).toLowerCase();
          payload[key] = element.value;
        });
        payload = { ...payload, ...this.torqueData };
        const response = await this.saveBatteryPackAssemblyData(payload);
        this.packBarcode = '';
        this.torqueData = {};
        this.torqueAllData = [];
        this.noOfScrew = 0;
        this.successTorque = 0;
        this.errorTorque = 0;
        this.torqueMasterDataArr = [];
        if (response) {
          this.setAlert({
            show: true,
            type: 'success',
            message: 'CREATED_RECORD',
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
    printData() {
    },
    async getModuleTorque() {
      await this.fetchTorqueData(this.machinename);
      const torqueList = {};
      this.totalScrews = 0;
      for (let i = 0; i < this.torque.length; i += 1) {
        if (!torqueList[this.torque[i].gunname]) {
          torqueList[this.torque[i].gunname] = {};
          torqueList[this.torque[i].gunname].torque = this.torque[i];
          torqueList[this.torque[i].gunname].totalnooftorque = +this.torque[i].totalnooftorque;
          torqueList[this.torque[i].gunname].gunname = this.torque[i].gunname;
          torqueList[this.torque[i].gunname].noOfScrew = 0;
          torqueList[this.torque[i].gunname].successTorque = 0;
          torqueList[this.torque[i].gunname].errorTorque = 0;
          this.totalScrews += +this.torque[i].totalnooftorque;
        }
      }
      this.torqueMasterDataArr = torqueList;
    },
  },
};
</script>
