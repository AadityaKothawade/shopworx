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
                <strong>{{ $t('packAssemblyQualityGate') }}</strong>
              </v-col>
              <v-col cols="12">
                <span><strong>{{ $t('batteryPackBarcode') }}</strong></span>
                <v-text-field class="v-text-width mr-3"
                outlined dense v-model="batteryPackBarcode">
                </v-text-field>
                <span><strong>{{ $t('type') }}</strong></span>
                <pre><strong>{{ plan.linename }}</strong></pre>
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
                  :packAssemblyRowItems="packAssemblyRowItems"></BatteryAssemblyChecklist>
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
import MenuButton from '../../../../ui-components/widgets/menu/MenuButton.vue';
import BatteryAssemblyChecklist from '../../../../ui-components/widgets/checklist/BatteryAssemblyChecklist.vue';
import Dialog from '../../../../ui-components/widgets/dialog/Dialog.vue';

export default {
  name: 'battery-pack-assembly-quality-gate',
  components: {
    MenuButton,
    BatteryAssemblyChecklist,
    Dialog,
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
      packAssemblyRowItems: [{
        parameter: 'Lid Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpb65-qkfkpXRyeUNOizycEHkijNagAUvanw&usqp=CAU',
        ],
        standards: 'Visual',
        status: true,
        inputtype: 'Radio',
      }, {
        parameter: 'Tray Inspection',
        specifications: [
          'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
          'Lorem ipsum dolor sit amet',
          'Lorem ipsum dolor sit amet Lorem',
        ],
        img: [
          'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSedXxYyNAjd_KJuA18V3oGlVZhQMl5fC5hUg&usqp=CAU',
        ],
        standards: 'Visual',
        status: false,
        inputtype: 'Radio',
      }],
      batteryPackBarcode: '',
      plan: {},
      dialog: false,
    };
  },
  async created() {
    this.stationname = localStorage.getItem('selectedSubAsset');
    this.linename = localStorage.getItem('linename');
    const response = await this.fetchInProgressPlanList({
      stationname: this.stationname, linename: this.linename,
    });
    if (response) {
      this.plan = this.planning;
      [this.selectedItem] = this.moduleList;
    } else {
      this.dialog = true;
    }
  },
  computed: {
    ...mapState('batteryPackAssembly', ['loading', 'planning']),
  },
  methods: {
    ...mapActions('batteryPackAssembly', ['fetchInProgressPlanList']),
    handleStationClick(item) {
      this.selectedItem = item;
    },
    skipClick() {
    },
    doneClick() {
    },
    savePackAssembly() {
    },
    printData() {
    },
  },
};
</script>
