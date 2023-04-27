<template>
  <v-flex>
    <template v-if="loading">
      <v-progress-linear indeterminate></v-progress-linear>
    </template>
    <v-card>
      <v-card-text>
        <v-row>
          <v-col cols="6" md="4" sm="6">
            <v-row>
              <v-col cols="12">
                <strong>{{ $t('packAssemblyQualityGate') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="batteryPackBarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>Challenger LR</strong></pre>
                <div class="mt-4"><span><strong>{{ $t('batteryPackNumber') }}</strong></span></div>
                <v-btn class="text-none mt-2" color="secondary" @click="printData">
                  {{ $t('print') }}
                </v-btn>
              </v-col>
            </v-row>
          </v-col>
          <v-col cols="12" md="8" sm="12">
            <v-row class="ml-4 mr-4 mt-4">
              <menu-button :items="moduleList" :selectedItem="selectedItem"
              :handleStationClick="handleStationClick"></menu-button>
            </v-row>
            <v-row class="ml-2">
              <v-col>
                <v-row>
                  <BatteryAssemblyChecklist :savePackAssembly="savePackAssembly"
                  :key="selectedItem._id" :indexRef='selectedItem.modulename'
                  :barcode="batteryPackBarcode"
                  :saveData="savePackAssembly" :submitData="submitPackAssembly"
                  :packAssemblyRowItems="packAssemblyRowItems"></BatteryAssemblyChecklist>
                </v-row>
              </v-col>
            </v-row>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </v-flex>
</template>
<script>
import {
  mapState,
  mapActions,
} from 'vuex';
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import BatteryAssemblyChecklist from '../../../../ui-components/widgets/checklist/BatteryAssemblyChecklist.vue';

export default {
  name: 'battery-pack-assembly-quality-gate',
  components: {
    MenuButton,
    BatteryAssemblyChecklist,
  },
  data() {
    return {
      moduleList: [
        {
          _id: 'SECTION_ONE',
          modulename: 'Section 1',
        },
        {
          _id: 'MODULE_LINKING',
          modulename: 'Module Linking',
        },
        {
          _id: 'PACK_ASSEMBLY',
          modulename: 'Pack Assembly',
        },
        {
          _id: 'CRITICAL_TO_THERMAL',
          modulename: 'Critical to Thermal',
        },
        {
          _id: 'ELECTRICAL',
          modulename: 'Electrical',
        },
      ],
      selectedItem: {},
      packAssemblyRowItems: [],
      batteryPackBarcode: '1234567890-1234567890-1234567890-12',
      childPartData: [
        {
          key: 'BMS',
          value: '1234567890-1234567890-1234567890-12',
        },
        {
          key: 'Smoke Detector',
          value: '1234567890-1234567890-1234567890-12f',
        },
      ],
      imageList: [
        'https://images.ctfassets.net/yadj1kx9rmg0/wtrHxeu3zEoEce2MokCSi/cf6f68efdcf625fdc060607df0f3baef/quwowooybuqbl6ntboz3.jpg',
        'https://reqres.in/img/faces/8-image.jpg',
      ],
    };
  },
  async created() {
    [this.selectedItem] = this.moduleList;
    this.stationname = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    this.machinename = localStorage.getItem('machinename');
    const response = await this.fetchInProgressPlanList({
      stationname: this.stationname, linename: this.linename,
    });
    await this.fetchCheckmaster(this.stationname);
    if (response) {
      this.plan = this.planning;
      [this.selectedItem] = this.moduleList;
    } else {
      this.dialog = true;
    }
    this.packAssemblyRowItems = this.checkmaster;
  },
  computed: {
    ...mapState('batteryPackAssembly', ['loading']),
  },
  methods: {
    ...mapActions('batteryPackAssembly', ['fetchInProgressPlanList', 'fetchCheckmaster',
      'saveCheckmaster']),
    handleStationClick(item) {
      this.selectedItem = item;
    },
    skipClick() {
    },
    submitPackAssembly() {
    },
    async savePackAssembly() {
      const payload = [];
      this.packAssemblyRowItems.forEach((value) => {
        payload.push({
          assetid: this.plan.assetid,
          machinename: this.machinename, // need to fix value
          checklisttype: value.checklisttype,
          parameter: value.checklisttype,
          standards: value.standards,
          group: value.group,
          acceptancecriteria: value.acceptancecriteria,
          planid: this.plan.planid,
          model: this.plan.model,
          linename: this.plan.linename,
          value: value.status,
          remark: value.remark,
          batterypackbarcode: this.batteryPackBarCode,
          variant: this.plan.variant,
        });
      });
      const apiStatus = await this.saveCheckmaster({ payload });
      if (apiStatus) {
        this.setAlert({
          show: true,
          type: 'success',
          message: 'ADDED',
        });
        this.resetCheckList();
      }
    },
  },
};
</script>
