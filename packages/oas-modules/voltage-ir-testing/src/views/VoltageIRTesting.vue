<template>
    <v-card>
      <v-card-title></v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="4">
            <v-row>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width"
                outlined dense :value="modulebarcode">
                </v-text-field>
                <span class="text-wrap"><strong>{{ $t('batteryPack') }}</strong></span>
                <pre><strong>{{ modulebarcode }}</strong></pre>
                <span class="text-wrap"><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ $t('challengerLR') }}</strong></pre>
              </v-col>
            </v-row>
          <v-row>
            <v-img max-height="150" max-width="250"
              src="./../../public/sop_diagram.png"></v-img>
          </v-row>
          </v-col>
          <v-col cols="8">
            <v-row>
              <menu-button :items="moduleList" :selectedItem="selectedModuleItem">
              </menu-button>
            </v-row>
            <v-row>
              <CellScanningTable :selectedModule="selectedModuleItem"
              :rowNo="selectedModuleItem.cellCount"
              :cellData="currentModuleCheckPoint"></CellScanningTable>
              <v-divider></v-divider>
            </v-row>
            <v-row>
              <v-btn class="mt-5 mb-5" color="secondary" @click="saveData">{{ $t('save') }}</v-btn>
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
      currentModuleCheckPoint: [],
      moduleCheckPointdata: [],
      moduleList: [],
      selectedModuleItem: {},
      modulebarcode: '',
    };
  },
  async created() {
    await this.fetchModuleCheckPointList();
    await this.getData();
    this.socket = socketioclient.connect('http://');
    this.socket.on('connect', () => {
      console.log('Connect');
    });
    this.socket.on('update_virtesting', (data) => {
      this.currentModuleCheckPoint.push({
        voltage: data.voltage,
        resistance: data.resistance,
      });
      if (this.selectedModuleItem.cellCount === this.currentModuleCheckPoint.length) {
        // TODO: Please check this var uses is use or not at time product deliver
        this.moduleCheckPointdata.push({
          module: this.selectedModuleItem.name,
          checkPointData: this.currentModuleCheckPoint,
        });
        if (this.selectedModuleItem.index
        !== this.currentModuleCheckPoint[this.currentModuleCheckPoint.length - 1].index) {
          this.currentModuleCheckPoint = [];
        }
        this.selectedModuleItem = this.moduleList[this.selectedModuleItem.index + 1];
      }
    });
  },
  computed: {
    ...mapState('voltageIRTesting', ['loading', 'moduleCheckPointList']),
  },
  methods: {
    ...mapActions('voltageIRTesting', ['fetchModuleCheckPointList']),
    getData() {
      const moduleData = this.moduleCheckPointList;
      this.moduleList.push({
        index: 0,
        name: `${ConstantString.MODULE} ${moduleData[0].modulename}`,
        cellCount: moduleData[0].noofcheckpoint,
      });

      for (let i = 1; i <= 5; i += 1) {
        this.moduleList.push({
          index: i,
          name: `${ConstantString.MODULE} ${moduleData[1].modulename}${i}`,
          cellCount: moduleData[1].noofcheckpoint,
        });
      }
      [this.selectedModuleItem] = this.moduleList;
    },
    saveData() {
      this.currentModuleCheckPoint = [];
      [this.selectedModuleItem] = this.moduleList;
    },
  },
};
</script>

<style scoped>
.v-text-width {
  max-width: 250px;
}
</style>
