<template>
    <v-card>
      <v-card-title></v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="3" md="3" sm="12">
            <v-row>
              <v-col cols="12" md="12" sm="12">
                <span><strong>{{ $t('moduleBarCode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="modulebarcode"
                @change="getModule()">
                </v-text-field>
                <span class="text-wrap"><strong>{{ $t('moduleBarCode') }}</strong></span>
                <pre><strong>{{ modulebarcode }}</strong></pre>
                <span class="text-wrap"><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ $t('challengerLR') }}</strong></pre>
              </v-col>
            </v-row>
            <v-row>
              <v-img max-height="150" max-width="250" class="mb-5"
                src="./../../public/sop_diagram.png"></v-img>
            </v-row>
          </v-col>
          <v-col cols="9" md="9" sm="12" class="pl-10"
          v-show="Object.keys( selectedModuleItem ).length != 0">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedModuleItem">
              </menu-button>
            </v-row>
            <v-row>
              <CellScanningTable :selectedModule="selectedModuleItem"
              :rowNo="selectedModuleItem.vircheckpoint"
              :cellData="moduleCheckPointdata"
              :onValueChange="handleVoltage"></CellScanningTable>
              <v-divider></v-divider>
            </v-row>
            <v-row>
              <v-btn class="mt-5 mb-5" color="secondary"
              :disabled="disabledSaveButton" @click="saveData">{{ $t('save') }}</v-btn>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
</template>
<script>
import {
  mapState,
  mapActions,
  mapMutations,
} from 'vuex';

import socketioclient from 'socket.io-client';
import MenuButton from './MenuButton.vue';
import CellScanningTable from './VoltageIRTestingTable.vue';
import ConstantString from '../constant/ConstantString';

export default {
  name: 'voltageIRTesting',
  components: {
    MenuButton,
    CellScanningTable,
  },
  data() {
    return {
      moduleData: [],
      moduleCheckPointdata: [],
      moduleList: [],
      selectedModuleItem: {},
      modulebarcode: '',
      isComplete: false,
      disabledSaveButton: true,
      changeValueIndex: null,
    };
  },
  async created() {
    this.socket = socketioclient.connect('http://localhost:11090');
    this.socket.on('connect', () => {
      console.log('Connect');
    });
    this.socket.on('update_virtesting', (data) => {
      if (!this.isComplete || this.changeValueIndex !== null) {
        const today = new Date();
        let month = today.getMonth() + 1;
        month = month < 10 ? `0${month}` : month;
        let date = today.getDate();
        date = date < 10 ? `0${date}` : date;
        const dateStr = `${today.getFullYear()}-${month}-${date} `;
        const timeStr = `${today.getHours()}:${today.getMinutes()}:${today.getSeconds()}`;
        const voltageStatus = (data.voltage >= this.selectedModuleItem.virminvoltage
        && data.voltage < this.selectedModuleItem.virmaxvoltage)
          ? ConstantString.OK : ConstantString.NOTOK;
        const tempCheckPointData = {
          linename: this.selectedModuleItem.linename,
          stationname: ConstantString.VIRTESTER,
          packbarcode: this.moduleBarCode.packbarcode,
          modulebarcode: this.moduleBarCode.modulebarcode,
          status: voltageStatus,
          voltage: data.voltage,
          resistance: data.resistance,
          datetime: dateStr + timeStr,
          customer: this.selectedModuleItem.customer,
          model: this.selectedModuleItem.model,
          variant: this.selectedModuleItem.variant,
          checkpointnumber: this.moduleCheckPointdata.length + 1,
          modulename: this.selectedModuleItem.modulename,
          assetid: this.selectedModuleItem.assetid,
        };
        if (this.changeValueIndex !== null) {
          this.moduleCheckPointdata[this.changeValueIndex] = tempCheckPointData;
          this.moduleCheckPointdata = [...this.moduleCheckPointdata];
          this.changeValueIndex = null;
        } else {
          this.moduleCheckPointdata.push(tempCheckPointData);
        }
      } else if (this.isComplete && !this.disabledSaveButton) {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please save checkpoint data',
        });
      } else {
        this.setAlert({
          show: true,
          type: 'error',
          message: 'Please scan another module barcode',
        });
      }
      if (this.selectedModuleItem.vircheckpoint === this.moduleCheckPointdata.length) {
        this.isComplete = true;
        this.disabledSaveButton = false;
      }
    });
  },
  computed: {
    ...mapState('voltageIRTesting', ['loading', 'moduleCheckPointList', 'moduleBarCode']),
  },
  methods: {
    ...mapMutations('helper', ['setAlert']),
    ...mapActions('voltageIRTesting', ['fetchModuleCheckPointList', 'saveAllCheckPointData',
      'fetchModuleBarcode']),
    getData() {
      this.moduleList = [];
      this.moduleCheckPointList.forEach((element, i) => {
        this.moduleList.push({
          ...{ index: i },
          ...element,
        });
      });
      const selectModule = this.moduleList.find(
        (module) => module.modulename === this.moduleBarCode.modulename,
      );
      if (selectModule !== undefined) {
        this.moduleCheckPointdata = [];
        this.isComplete = false;
        this.selectedModuleItem = selectModule;
      }
    },
    async saveData() {
      if (this.isComplete) {
        let isAllStatusOK = true;
        for (let i = 0; i < this.moduleCheckPointdata.length; i += 1) {
          if (this.moduleCheckPointdata[i].status !== 'OK') {
            isAllStatusOK = false;
            break;
          }
        }
        if (!isAllStatusOK) {
          if (await this.$root.$confirm.open(
            'Alert',
            'Are you sure you want to save checkpoint data',
          )) {
            this.moduleData.push({
              moduleName: this.selectedModuleItem.modulename,
              checkPointData: this.moduleCheckPointdata,
            });
            this.disabledSaveButton = true;
            this.modulebarcode = '';
          }
        } else {
          this.moduleData.push({
            moduleName: this.selectedModuleItem.modulename,
            checkPointData: this.moduleCheckPointdata,
          });
          this.disabledSaveButton = true;
          this.modulebarcode = '';
        }
        if (this.moduleData.length === this.moduleList.length) {
          let payload = [];
          for (let i = 0; i < this.moduleData.length; i += 1) {
            payload = [
              ...payload,
              ...this.moduleData[i].checkPointData,
            ];
          }
          const response = await this.saveAllCheckPointData(payload);
          if (response) {
            this.moduleCheckPointdata = [];
            this.selectedModuleItem = {};
            this.setAlert({
              show: true,
              type: 'success',
              message: 'Successfully data update',
            });
          } else {
            this.setAlert({
              show: true,
              type: 'error',
              message: response.error,
            });
          }
        }
      }
    },
    async getModule() {
      await this.fetchModuleBarcode(this.modulebarcode);
      await this.fetchModuleCheckPointList({
        linename: this.moduleBarCode.linename,
        customer: this.moduleBarCode.customer,
        variant: this.moduleBarCode.variant,
      });
      this.getData();
    },
    async handleVoltage(index) {
      this.changeValueIndex = index;
    },
  },
};
</script>

<style scoped>
.v-text-width {
  max-width: 250px;
}
</style>
